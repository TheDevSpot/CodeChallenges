# Products

An Expo screen and a small Node API for [issue #1](https://github.com/TheDevSpot/CodeChallenges/issues/1).
Only the Public tab is implemented. Saved and Categories are disabled.

## Run locally

Use Node.js 24 or newer. Run these commands from this directory.

```sh
npm ci
npm run server
```

In a second terminal, start Expo with `npm start`. Press `w` to open
`http://localhost:8081`, `a` for the Android emulator, or `i` for the iOS simulator.

For a physical device on the same trusted network, start the API with
`HOST=0.0.0.0 npm run server` and use your computer's LAN address when starting
Expo, for example `EXPO_PUBLIC_API_URL=http://192.168.1.42:3000 npm start`.
The API uses port 3000 by default. Set `WEB_ORIGIN` on the server if the web
client runs on a different origin.

## Try it

- Tap a product to select its radio button. Use the switch or three-dot menu to change its visibility.
- Type `pot` in the bottom field, then tap a suggestion or submit a name with the arrow or keyboard.
- Check the new item at the top. It has a default image, no price and no description.
- Use the search icon to filter products by name. Reload to see the saved data.

The API keeps data in memory and resets when restarted. It serves the catalog and
suggestions at `GET /products`, accepts `{ "name": "Rye" }` at `POST /products` and
updates visibility with `PATCH /products/:id` and `{ "isPublic": false }`.

## Verify

```sh
npm test
npm run lint
npm run typecheck
npx expo export --platform all
```

The three sample thumbnails are from Unsplash under the [Unsplash License](https://unsplash.com/license)
([wheat](https://images.unsplash.com/photo-1509440159596-0249088772ff),
[brown bread](https://images.unsplash.com/photo-1549931319-a545dcf3bc73),
[atta](https://images.unsplash.com/photo-1586444248902-2f64eddc13df)).
