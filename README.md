# 證據之港 | Harbor of Evidence

A free, browser-based 3D game in Traditional Chinese about how cancer research reasons from evidence.

**Play it in the browser: https://hanyingjhuang.github.io/harbor-of-evidence/**

You are the new research intern at 汐尾研究所, an institute on the back road behind the school in 汐尾村, a fishing village that a news report has labeled a "cancer village." Twenty villagers each bring you one question about their own illness or their family's. You listen, agree with them on what you will look into, gather the records, seal a prediction, read an experiment's result, and tell them what the evidence can and cannot say. Cases M01 to M10 are supervised by 沈知微, a molecular biologist; T01 to T10 by 江宥庭, a cell immunologist. Two retired professors on the back road, 朱教授 (a geneticist) and 羊教授 (an epidemiologist), review your claims; the first one you agree to work with stays your partner. Each case retells one published study, which is named, with its PubMed link, only at the case's closing meeting. All numbers, branches, names and lines are simulated for teaching; no real patient is quoted.

## Run locally

From the repository folder, run `python3 -m http.server 8000` and open http://localhost:8000.

Walk by clicking the ground or with WASD and the arrow keys. Click a person to talk, or an object to look at it; number keys pick a reply, and walking away ends the conversation (a question left unanswered is asked again at the next meeting). The map in the upper left marks the people who can move the open case forward; click it or press M for the whole map. The list below it names the next step. Villagers with news walk up to you and wait beside you; the conversation starts when you click them or press E. Drag to look around; after two seconds standing still, the view turns back to face the way you face; V or the **自動視角** button switches between the automatic follow view, first person, a high view from behind and a view from far above. **調查手記** opens the notebook. The bus stop signs in the village and in front of the city hospital take you between the two.

## How a case works

- **The request.** Each client waits at a landmark in the village. The case starts only when they agree to it; a client under eighteen comes with a carer, and still decides what to tell you. Saying "not today" leaves the case open for later.
- **Time.** Time is counted in ten-minute slots, 24 to a day, starting at 08:00. Only fetching data costs slots, and each item is charged once; walking, the bus, revisits and second tries cost nothing more. A day that runs past its 24th slot carries the rest into the next morning, which starts at 海角民宿.
- **The data version.** Each case has two versions of its records, 甲 and 乙. The version is drawn when you accept the case and does not change; playing the case again draws the version you have not played.
- **Evidence.** Three records unlock the experiment: one from the field visit, the original report at the city hospital (the township clinic makes the referral, and the bus takes you there), and the library's study for comparison. Misreading the original sends you back to read it again. An optional side trip adds context, and someone may stop you with a question about how you read the field record.
- **Prediction and result.** Before any result is shown, you seal a prediction. The lab then shows the result as a chart, and you choose what to check next.
- **The claim.** You tell a professor what the result supports. A claim that goes past the data is sent back, and you can also choose to hold back and close with a limited answer. Then you settle the next step with your supervisor and tell the client.
- **The closing meeting.** The case closes at the institute. Only then does it show its number and title, what you hand over, your first prediction, every point where you changed your mind, the slots you used against the script's reference counts, the study behind it with its PubMed link, and a take-home report.
- **The professors.** Sooner or later someone mentions the two retired professors on the back road. 朱教授 lives in the old timber dormitory and pins every household to the wall of her study; 羊教授 lives in the concrete house with the goat and fills ledgers. Each case names the professor whose view suits it; if you already work with the other, your partner asks the question instead, and the two never meet.
- **Saving.** Progress is saved on the device after every choice: the open case, its version, the records read, open questions, slots, the first prediction and the latest correction, and every closed case. **選單** has 暫停, which shows where the case stands, and a restart that keeps which versions you have played.
- **The village meeting.** After four cases are closed, the village chief asks you to speak at a public meeting about whether 汐尾村 really is a cancer village.
- **Beyond the village.** The main road crosses a river by a floodgate and a bridge to a small station quarter at the end of a branch line, with a taxi rank, shops, a seafood restaurant and a park; the city hospital is one bus ride north. To the east the road runs between rice paddies, a lotus pond, a brick farmhouse and fish ponds. You can also cast divination blocks at the temple, draw a fortune stick, buy a drink, feed the fish or rake the drying rice; these small things carry no case content.

## Files

| File | Contents |
| --- | --- |
| `village-intern-data.js` | The twenty cases, read from the course script by `tools/internship/parse-scripts.py` |
| `village-intern.js` | The internship's rules (slots, data versions, records, prediction, closing) and the conversations built from each case |
| `village-talk.js` | Conversation rules, shared by the browser and the checker |
| `village-people.js` | Villagers, daily schedules and small talk |
| `village-intern-world.js` | 汐尾研究所, the city hospital and the bus stops, and where each case's people wait |
| `village-map.js`, `village-build.js`, `village-districts.js` | The village layout, its 3D construction, and the town and land beyond its old edges |
| `village-sky.js` | Daylight, night and daily weather from the village clock |
| `world.js`, `harbor-*.js` | Renderer, surface patterns, detailed furniture and vehicles, people, boats, animals and software fallback |
| `game.js` | Slots and clock, conversations, notebook, closing meeting, saving |
| `tools/playthrough.js` | Offline checker for the twenty cases |
| `models/people/`, `models/motion/`, `tools/people/` | The people who play every character and the motion-capture clips that move them (Microsoft Rocketbox, MIT License), and the scripts that fit both to the game's skeleton |
| `models/textures/`, `tools/textures/` | Photo detail maps for walls, paving, roads, grass, soil and sand (Poly Haven, CC0; authors in `models/textures/CREDITS.txt`), and the script that builds them |
| `models/fisherman/`, `models/monobloc-chair/`, `tools/build-villager.py`, `tools/pack-model.py`, `tools/fisherman.json` | Imported test models and the scripts that built them |

## Checking the stories

`node tools/playthrough.js` plays every case without a browser in a few seconds. Given the course script as an argument, it also checks the script's quoted lines. It checks:

- that every case's routes cost the slots the script states: the base route, the synchronized request, the side trip, and version 乙 with its review and with one rejected claim;
- that the long way, with every wrong turn and second try, can still be closed, and costs each wrong turn only once;
- that a case saved halfway resumes in the same version with the same slots, and that a replay draws the version not yet played;
- that all twenty can be played one after another on one save;
- that no case number, title or paper shows before the closing meeting;
- that every line the script gives a player to hear is spoken somewhere in the game.

## People

Every villager, passer-by and the intern is played by one of 69 people from the [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) avatar library, copyright 2020 Microsoft and released under the MIT License, whose notice ships in `models/people/LICENSE`. `models/people/cast.json` names the person behind each character, and most passers-by share a person with someone else. `tools/people/convert-people.sh` fetches each person from GitHub, fits it in Blender to the game's skeleton with `tools/people/export-avatar.py` so that walking, sitting, blinking and talking move it, and shrinks its textures to 512 pixels with `tools/people/pack-avatar.py`. A person whose name ends in `_gray` is a copy with the hair drawn toward silver by `tools/people/gray-variant.py`, worn by older villagers. They move on motion-capture clips from the same library: walking and running at six speeds, standing, glancing around, sitting, talking, listening, working with their hands and crouching. `tools/people/convert-motion.sh` fetches the clips and bakes them with `tools/people/bake-clips.py` into `models/motion/m.json` and `f.json`, one set for men and one for women. Each clip's step length is matched to the distance walked, so a planted foot barely slides. Reading, writing, typing and the microscope keep hand poses drawn for the props they hold, and climbing and jumping keep drawn poses. The people load in the background, and the drawn figures stand in until they arrive. Adding `?figures` to the address keeps the drawn figures, and so does a browser that draws WebGL in software.

## Imported test models

Adding `?imports` to the address (https://hanyingjhuang.github.io/harbor-of-evidence/?imports) sets two imported models down in front of you, to judge how textured models look in the village. They stand still and cannot be talked to. Without `?imports` the game neither loads nor draws them.

- **A fisherman** built in Blender with MPFB from the MakeHuman system assets (body, Asian middle-aged male skin, eyes, brows, lashes, teeth, hair, work overalls and boots), all released as CC0. `tools/build-villager.py` builds him from `tools/fisherman.json` with a slight resting smile and the arms posed down, and `tools/pack-model.py` shrinks the textures for the browser.
- **A plastic monobloc chair**: Plastic Monobloc Chair 01 by Kuutti Siitonen from Poly Haven, CC0, with its 1K color texture.
