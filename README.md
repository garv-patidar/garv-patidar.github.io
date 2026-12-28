# My projects website

See it on your computer: `npm run dev`, then open http://localhost:4321

## Change a project

Each project has a folder in `src/content/projects`:

- `index.md` has its name, description, colour and videos.
- `cutout.webp` is the big picture on the home page. Without one, the first photo is used.
- `photos/` has the finished photos, and `making/` has the making photos.

Photos show up by themselves, in number order. The file name is the caption: `03-fitting-the-wheels.jpg` becomes "Fitting the wheels".

## Add a project

    npm run new:project -- "My robot"
    npm run add:photos -- my-robot photos ~/Desktop/finished
    npm run add:photos -- my-robot making ~/Desktop/making

New projects start as a draft that only you can see. Set `draft: false` in its `index.md` to publish it.

Videos: put an MP4 in `public/videos` and write `/videos/name.mp4`, or paste an Instagram or YouTube link. Instagram accounts must be public for the video to show.

## Write a blog post

    npm run new:post -- "What I learned"

A video link on its own line becomes a player.

## The private section

1. Make a folder called `private` next to this file. Put notes in it as `.md` or `.txt` files, and photos if you like.
2. Run `npm run lock` and choose a password.
3. Publish. Visitors need the password to read it. Run `npm run lock` again after changing anything.

The notes are encrypted on your computer, and the `private` folder is never uploaded. The encrypted file is public, so anyone can download it and guess at the password: use a long one. If you forget it, nobody can open the published copy. Don't keep bank details, ID numbers or passwords here.

## Your name and links

They are in `src/site.config.ts`. The About page is `src/pages/about.astro`.
