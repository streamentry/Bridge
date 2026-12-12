# Bridge toolchain and checker compatibility

Use the committed lockfile with `npm ci`. Bridge currently uses Astro 6.4.8, TypeScript 6.0.3, and `@astrojs/check` 0.9.12. The checked-in `.nvmrc` selects Node 22; `package.json` supports Node 22.13+ within major 22 and Node 24+. A clean installation and the complete type check were verified in the build workspace on Node 24.24.0.

## Why there is an npm override

The original dependency resolution produced this incompatible combination in the checker's WebAssembly loader:

| Component | Resolved version | Relevant behavior |
| --- | --- | --- |
| `@astrojs/check` | 0.9.12 | Uses `@astrojs/language-server` for Astro diagnostics. |
| `@astrojs/language-server` | 2.17.4 | Uses the `astro2tsx` converter. |
| `@astrojs/astro2tsx` | 0.1.6 | Declares both emnapi core and runtime at `2.0.0-beta.3`. |
| `@napi-rs/wasm-runtime` | 1.2.7 | Accepts several core and runtime versions as independent peers. |
| Core resolved by that loader | `2.0.0-beta.3` | Paired with the incompatible runtime below. |
| Runtime resolved by that loader | `1.11.3` | Supplied the context used with core 2. |

The conversion module imported successfully but its exported `convertToTsx` function and enum values were `undefined`. This was reproduced using a direct ESM import, independent of Bridge components and TypeScript diagnostics. It was a loader/dependency problem, not an indication that the application passed type checking.

The following narrow override aligns the loader's peers with the versions its caller already declares:

```json
{
  "overrides": {
    "@napi-rs/wasm-runtime": {
      "@emnapi/core": "2.0.0-beta.3",
      "@emnapi/runtime": "2.0.0-beta.3"
    }
  }
}
```

After a normal dependency update and a fresh `npm ci`, the converter exposed working values, converted an Astro fixture into TSX, and allowed `npm run check` to inspect all 45 project files. The checker then reported a real application type mismatch in the lesson-order helper; that mismatch was fixed in source. The subsequent complete check reported zero errors, warnings, or hints.

The override changes npm dependency resolution. There are no hidden edits to `node_modules`, suppressed diagnostics, skipped Astro files, or substitute commands pretending to be `astro check`. It is scoped to the WASM loader rather than forcing every dependency that uses emnapi to use the same major version.

## Regression and reproducibility

`tests/toolchain.test.mjs` resolves `astro2tsx` through the installed checker and language server. It verifies that the conversion function exists and actually converts a small typed Astro component. This catches the observed failure even if a package can technically be imported.

Run the normal checks after installation:

```sh
npm ci
npm run check
npm test
npm run build
```

The committed lockfile, not an unrecorded global installation, controls the dependency graph. CI selects the supported Node major from `.nvmrc` and uses the same installation command.

## When to remove the override

Revisit it when updating the Astro checker, language server, converter, or WASM runtime. On a separate branch, remove the override, regenerate the lockfile, and perform a clean installation. Remove the workaround only when the converter regression, full type check, tests, build audits, and browser checks pass with that new graph. Inspect the resolved core/runtime pair; do not assume a successful package import establishes compatibility.

The formatter dependencies are pinned separately: Prettier 3.10.2 and `prettier-plugin-astro` 1.1.2. Formatting does not replace compilation, content validation, or browser verification.

## Related upstream evidence

- [Astro language-server changelog](https://github.com/withastro/astro/blob/main/packages/language-tools/language-server/CHANGELOG.md) describes the switch to the newer `astro2tsx` implementation in 2.17.0.
- [Astro issue 18642](https://github.com/withastro/astro/issues/18642) records an earlier core/runtime peer mismatch involving different versions and pnpm.
- [Astro issue 18653](https://github.com/withastro/astro/issues/18653) discusses how checker import failures could be hidden behind a misleading missing-package message.

Those reports provide related context. The exact npm graph, undefined-export behavior, and successful fix described above were observed in this repository; they are not claims that the earlier reports describe the identical release combination.
