# 證據之港 | Harbor of Evidence

A free, browser-based 3D investigation game in Traditional Chinese about how cancer research reasons from evidence.

**Play it in the browser: https://hanyingjhuang.github.io/harbor-of-evidence/**

You arrive in 汐尾村, a fishing village that a news report has labeled a "cancer village." The villagers keep their own daily routines, and you can talk to any of them freely. You hear gossip, half-remembered facts and plain mistakes, and in time households start asking for your help. Two retired professors live at opposite ends of the back road and have not spoken in forty years: 朱教授, a geneticist with a wall of pins and red string, and 羊教授, an epidemiologist who counts everything and keeps a goat. What you say to the villagers decides which professor you end up working with. Together you gather the pieces, choose which experiments to look into, and work out the molecular mechanism, or decide how far the evidence can go. Each household's story retells a published cancer study, and every fact links to its PubMed source. Choices cannot be undone, so each playthrough unfolds and ends differently.

## Run locally

From the repository folder, run `python3 -m http.server 8000` and open http://localhost:8000.

Walk by clicking the ground or with WASD and the arrow keys. Click a person to talk, or an object to look at it; number keys pick a reply, and walking away ends the conversation (a question left unanswered is asked again at the next meeting). The map in the upper left marks the people and things that can move a case forward; click it or press M for the whole map. The list below it names the next step for every open case. Villagers with news walk up to you and wait beside you; the conversation starts when you click them or press E. Drag to look around; after two seconds standing still, the view turns back to face the way you face; V or the **自動視角** button switches between the automatic follow view, first person, a high view from behind and a view from far above. **調查手記** opens the notebook, and the game saves after every choice.

## How a case works

- **Rumors.** Villagers mention a household's trouble during small talk, or come over to tell you. Who mentions what changes from game to game.
- **The request.** Once you have heard enough, or a nurse points you there, the family asks for help.
- **Evidence.** Each fact you can learn comes from the original case's cited records, shown in the notebook with links to PubMed. Villagers paraphrase, hesitate and get things wrong. Every planted mistake has a record somewhere that corrects it.
- **Tools.** Some routes need something in hand: the reading-room cabinet key, a counselor's business card, a student's library login, a flashlight.
- **Consent.** Clinic staff and the genetic counselor discuss a patient only with the family's permission. Reading someone's papers without asking has consequences.
- **The professors.** Sooner or later someone mentions the two retired professors on the back road.
  - 朱教授 lives in the old timber dormitory and pins every household to the wall of her study.
  - 羊教授 lives in the concrete house with the goat and fills ledgers.

  Who sends you to whom depends on what you say, and the first one you agree to work with stays your partner; the other keeps a polite distance. Bring your partner what you have learned, and they react in their own way, sometimes misremembering a detail. 朱教授's colleagues answer sooner. 羊教授 knows more people, so he can ask one more favor, but his answers take longer.
- **Experiments.** Together you choose which studies or experiments to look into. A professor can only ask former colleagues a few favors, so not every design can be checked. A result comes back a few hours later in game time, and it reports what that design found when it was actually done. Some designs answer the question, some mislead in instructive ways, and some tell you nothing new.
- **The mechanism.** When you think you understand, you tell your partner how it works, or how far the evidence can go when the studies do not reach a mechanism. This happens once and cannot be taken back. Saying the right thing without enough evidence behind it costs you as well.
- **The answer.** You tell the family what you think. Each case can end in several ways:
  - a clear resolution (水落石出), or a clear one reached through a lie;
  - a shaky one, because the evidence was thin, because the professor and you went down the wrong road, or because you reached the answer alone;
  - a wrong answer, with its own consequences.

  Afterwards the debrief shows the study's own conclusion and its sources.
- **Beyond the village.** The main road crosses a river by a floodgate and a bridge to a small station quarter at the end of a branch line, with a taxi rank, shops, a seafood restaurant and a park. To the east it runs between rice paddies, a lotus pond, a brick farmhouse and fish ponds. Around the village you can also cast divination blocks at the temple, draw a fortune stick, buy a drink, feed the fish or rake the drying rice; these small things carry no case content.
- **Time and weather.** The village keeps a clock. Villagers and passers-by follow their own day, shops open and close, the sun crosses the sky, and lamps and windows light up after dark. Each day draws its own weather: clear, hazy, overcast or drizzly.
- **The village meeting.** After several households have answers, the village chief asks you to speak at a public meeting about whether 汐尾村 really is a cancer village.

## Files

| File | Contents |
| --- | --- |
| `cases.js`, `cases-*.js` | The original cases: cited records, decisions and PubMed sources |
| `village-talk.js` | Conversation and quest rules, shared by the browser and the checker |
| `village-people.js` | Villagers, daily schedules, small talk, carryable tools |
| `village-case-*.js` | One household story per original case |
| `village-map.js`, `village-build.js`, `village-districts.js` | The village layout, its 3D construction, and the town and land beyond its old edges |
| `village-sky.js` | Daylight, night and daily weather from the village clock |
| `world.js`, `harbor-*.js` | Renderer, surface patterns, detailed furniture and vehicles, people, boats, animals and software fallback |
| `game.js` | Clock, conversations, notebook, saving |
| `tools/playthrough.js` | Offline checker for the conversation graph |
| `models/people/`, `models/motion/`, `tools/people/` | The people who play every character and the motion-capture clips that move them (Microsoft Rocketbox, MIT License), and the scripts that fit both to the game's skeleton |
| `models/textures/`, `tools/textures/` | Photo detail maps for walls, paving, roads, grass, soil and sand (Poly Haven, CC0; authors in `models/textures/CREDITS.txt`), and the script that builds them |
| `models/fisherman/`, `models/monobloc-chair/`, `tools/build-villager.py`, `tools/pack-model.py`, `tools/fisherman.json` | Imported test models and the scripts that built them |

## Checking the stories

`node tools/playthrough.js` loads every case and plays the whole village 400 times without a browser, which takes about ten minutes. Pass a number to change the count, or `--case eyes,brca` to check only some cases. It checks:

- every link, condition and effect;
- that every key fact can be earned;
- that every planted mistake can be corrected;
- that no random sequence of choices leaves a case impossible to finish;
- that numbers spoken while handing over a fact come from the case records;
- that removing any single person or item still leaves a route to a clear resolution;
- that no clear resolution is possible without the partner professor or without any experiment;
- that every case can be seen through with either professor;
- that experiment results wait for game time to pass;
- that every kind of ending is reached in some run.

## People

Every villager, passer-by and the investigator is played by one of 49 people from the [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) avatar library, copyright 2020 Microsoft and released under the MIT License, whose notice ships in `models/people/LICENSE`. `models/people/cast.json` names the person behind each character, and most passers-by share a person with someone else. `tools/people/convert-people.sh` fetches each person from GitHub, fits it in Blender to the game's skeleton with `tools/people/export-avatar.py` so that walking, sitting, blinking and talking move it, and shrinks its textures to 512 pixels with `tools/people/pack-avatar.py`. A person whose name ends in `_gray` is a copy with the hair drawn toward silver by `tools/people/gray-variant.py`, worn by the older women. They move on motion-capture clips from the same library: walking and running at six speeds, standing, glancing around, sitting, talking, listening, working with their hands and crouching. `tools/people/convert-motion.sh` fetches the clips and bakes them with `tools/people/bake-clips.py` into `models/motion/m.json` and `f.json`, one set for men and one for women. Each clip's step length is matched to the distance walked, so a planted foot barely slides. Reading, writing, typing and the microscope keep hand poses drawn for the props they hold, and climbing and jumping keep drawn poses. The people load in the background, and the drawn figures stand in until they arrive. Adding `?figures` to the address keeps the drawn figures, and so does a browser that draws WebGL in software.

## Imported test models

Adding `?imports` to the address (https://hanyingjhuang.github.io/harbor-of-evidence/?imports) sets two imported models down in front of you, to judge how textured models look in the village. They stand still and cannot be talked to. Without `?imports` the game neither loads nor draws them.

- **A fisherman** built in Blender with MPFB from the MakeHuman system assets (body, Asian middle-aged male skin, eyes, brows, lashes, teeth, hair, work overalls and boots), all released as CC0. `tools/build-villager.py` builds him from `tools/fisherman.json` with a slight resting smile and the arms posed down, and `tools/pack-model.py` shrinks the textures for the browser.
- **A plastic monobloc chair**: Plastic Monobloc Chair 01 by Kuutti Siitonen from Poly Haven, CC0, with its 1K color texture.
