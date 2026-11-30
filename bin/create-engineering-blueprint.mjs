#!/usr/bin/env node
import { main } from '../src/cli.mjs';
import { BlueprintError } from '../src/core.mjs';
try {
  process.exitCode = await main();
} catch (error) {
  if (error instanceof BlueprintError || error.code === 'EACCES' || error.code === 'EPERM') {
    console.error(`ERROR: ${error.message}`);
    process.exitCode = 2;
  } else {
    console.error(error);
    process.exitCode = 2;
  }
}
