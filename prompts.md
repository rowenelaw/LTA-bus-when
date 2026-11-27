# Prompts

## Prompt 1

```text
1. build me a singapore based bus application that tracks real time bus arrival times and include search bar to input bus stop code for quick access to arrival data and favourites functionality. 2. build just the front end for now, i will establish an api connection later.
```

## Prompt 2

```text
1. add a serverless connection that pulls data from LTA's data mall using the following end points:
# Next buses at a stop (v3, the current version; refreshes every 20 seconds):
https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival?BusStopCode=04121
# To ask about one service only, add &ServiceNo=7

# Every request needs the header:  AccountKey: <LTA_ACCOUNT_KEY>

2. store this in /api at project root level (not the source file)

3. include a /health.ts and /busarrival.ts within the same subfolder

4. do not hardcode any key, i will input them manually
```

## Prompt 3

```text
collate all prompts in prompts.md file
```
