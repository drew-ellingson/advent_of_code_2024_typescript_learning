import { Tree, formatFiles, updateJson, readNxJson, joinPathFragments } from '@nx/devkit';
import { applicationGenerator } from '@nx/node';
import * as dotenv from 'dotenv';

dotenv.config({ path: process.cwd() + '/.env' });

export default async function (tree: Tree, schema: { day: number }) {
  const dayStr = schema.day.toString().padStart(2, '0');
  const name = `day-${dayStr}`;
  const appRoot = `days/${name}`;

  // 1. Run the default Node app generator with your options
  await applicationGenerator(tree, {
    name: name,
    directory: appRoot,
    unitTestRunner: 'none',
    e2eTestRunner: 'none',
    linter: 'none',
  });

  // 2. Move main.ts to app root and delete src/
  const mainSrcPath = joinPathFragments(appRoot, 'src/main.ts');
  const mainDestPath = joinPathFragments(appRoot, 'main.ts');
  if (tree.exists(mainSrcPath)) {
    tree.write(mainDestPath, tree.read(mainSrcPath, 'utf-8')!);
  }

  const srcPath = joinPathFragments(appRoot, 'src');
  if (tree.exists(srcPath)) {
    tree.delete(srcPath);
  }

  // 3. Fetch input from Advent of Code
  const cookie = process.env.AOC_COOKIE;
  const year = process.env.AOC_YEAR;
  if (!cookie || !year) {
    throw new Error('AOC_COOKIE or AOC_YEAR not set in environment');
  }

  const url = `https://adventofcode.com/${year}/day/${schema.day}/input`;
  const response = await fetch(url, {
    headers: {
      cookie: `session=${cookie}`,
      'User-Agent': 'github.com/drew-ellingson/advent_of_code_2024_typescript_learning by drew.ellingson@gmail.com'
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch input: ${response.statusText}`);
  }

  const inputData = await response.text();

  const realInputFilePath = joinPathFragments(appRoot, 'input', 'real-input.txt');
  tree.write(realInputFilePath, inputData);

  const sampleInputFilePath = joinPathFragments(appRoot, 'input', 'sample-input.txt');
  tree.write(sampleInputFilePath, '');

  const readmeFilePath = joinPathFragments(appRoot, 'README.md');
  tree.write(readmeFilePath, `## ${name} Notes / Thoughts: \n\n`);

  // 4. Update project.json: point main to main.ts at root, update run target
  const projectJsonPath = joinPathFragments(appRoot, 'project.json');
  updateJson(tree, projectJsonPath, (json) => {
    // Update build/main if present
    if (json.targets?.build?.options?.main) {
      json.targets.build.options.main = joinPathFragments(appRoot, 'main.ts');
    }
    // Remove serve target
    delete json.targets.serve;
    // Add run target
    json.targets.run = {
      executor: 'nx:run-commands',
      options: {
        command: `npx ts-node ${appRoot}/main.ts`,
      },
    };
    return json;
  });

  await formatFiles(tree);
}