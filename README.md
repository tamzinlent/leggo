# Leggo

**A 3D game about losing your friends on a night out, and getting everyone home.**

![Cut-out people dancing in front of a painted screen under a pink sky](assets/screenshot.jpg)

You've lost all three of your friends and somebody's after your phone. Get everyone into a taxi before the lights come up at 3am.

I made Leggo to help people get home safely and understand bystander behaviour. The project is from 2025, and this is the 2026 web version.

[Play it](https://tamzincv.com/play/leggo.html)

## What's in it

- A crowd of cut-out people wearing my paintings, whom you can talk to, dance with and search
- Side quests where someone might need help, with real advice and links to where it comes from (NHS, St John Ambulance, GOV.UK, Right To Be)
- A dressing-up box, and a totem so your friends can spot you
- A soundtrack of out-of-copyright tunes, played live by the browser as club tracks

## How it works

- `js/leggo.js` holds the whole game: the places, the crowd, the quests, the sound and the drawing loop
- The music is written as notes in the code and played with the Web Audio API, so there are no sound files
- Works with a keyboard, a mouse or a thumb

## Run it

There's nothing to build. Clone the repo and serve the folder:

```bash
git clone https://github.com/tamzinlent/leggo.git
cd leggo
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Credits

Idea, design and paintings by [Tamzin Lent](https://tamzincv.com). 3D by [three.js](https://threejs.org) (MIT licence).
