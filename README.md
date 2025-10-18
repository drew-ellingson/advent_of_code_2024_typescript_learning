## Advent of Code 2024 Typescript Learning

I am not good at typescript and I need it for some work projects. This is me learning.

### Day Setup

There is a custom plugin `app-customizer` with an AoC specific generator `aoc-app` to build a blank AoC day. 

This generator expects the following env vars in `.env`
- `AOC_COOKIE`
- `AOC_YEAR`

The generator:

- builds a new app under `days/day-<n>`
- grabs the input data from AoC and puts it in `days/day-<n>/input/real-input.txt`
- makes a blank sample data file at `days/day-<n>/input/sample-input.txt`
- scaffolds a minimal solution file and places it at `days/day-<n>/main.ts`

This plugin can be built via:

```
npx nx build app-customizer 
```

and then a new day can be initialized via:

```
nx generate app-customizer:aoc-app --day <n>
```
