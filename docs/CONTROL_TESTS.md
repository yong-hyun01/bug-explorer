# Touch controls QA

- Portrait touch controls: analog thumbstick; drag inside gameplay canvas for floating touch joystick.
- Small deflection = sneak; full deflection = faster movement. Supports diagonal movement.
- Jump/catch remain independent pointer targets and short presses are buffered; keyboard arrows/WASD + existing action keys remain compatible.
- Free-flight maps use up/down steering and hide jump. Pointer release, cancellation, page blur and orientation change reset inputs.
- Tested on isolated Chromium with real CDP touch inputs: portrait 390×844, 320×568, landscape 844×390; diagonal and reversal, small deflection, two simultaneous touches with jump/catch, short tap and cancel, keyboard, sky controls. No JS exceptions.
- Safari hardware itself was not tested.

Run the regression smoke test from the project root on Windows with the local preview running and Node (tested v26):
```cmd
node tools/joystick-smoke.cjs
```
Optional environment variables: `CHROME_PATH`, `GAME_URL`, `JOYSTICK_SCREENSHOT`. The script uses an isolated disposable browser profile, not the user's saved collection.
