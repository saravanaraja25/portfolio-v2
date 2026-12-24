import { config, collection, singleton, fields } from '@keystatic/core';

// Local mode edits files on disk (npm run dev, then open /keystatic).
// For editing on the live site, set NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO=owner/repo and the
// Keystatic GitHub app env vars; edits are then committed to that repo.
const repo = process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO as `${string}/${string}` | undefined;

export default config({
  storage: repo ? { kind: 'github', repo } : { kind: 'local' },
  ui: {
    brand: { name: 'saravanaraja.in' },
    navigation: {
      Site: ['site', 'home', 'about'],
      Content: ['projects', 'posts'],
    },
  },

  singletons: {
    site: singleton({
      label: 'Site settings',
      path: 'content/site',
      schema: {
        name: fields.text({ label: 'Name' }),
        greeting: fields.text({ label: 'Greeting above the name' }),
        role: fields.text({ label: 'Role line' }),
        location: fields.text({ label: 'Location' }),
        heroLede: fields.text({ label: 'Hero intro', multiline: true }),
        heroStickers: fields.array(fields.text({ label: 'Sticker' }), { label: 'Hero stickers', itemLabel: (p) => p.value }),
        ticker: fields.array(fields.text({ label: 'Word' }), { label: 'Ticker words', itemLabel: (p) => p.value }),
        socials: fields.object(
          {
            github: fields.url({ label: 'GitHub' }),
            linkedin: fields.url({ label: 'LinkedIn' }),
            instagram: fields.url({ label: 'Instagram' }),
            facebook: fields.url({ label: 'Facebook' }),
          },
          { label: 'Social links' },
        ),
        footer: fields.text({ label: 'Footer line' }),
        seoTitle: fields.text({
          label: 'Search title',
          description: 'Shown as the title in Google results for the home page. Start with your name.',
        }),
        seoDescription: fields.text({
          label: 'Search description',
          description: 'One or two sentences shown under the title in Google and used by AI assistants.',
          multiline: true,
        }),
      },
    }),

    home: singleton({
      label: 'Home page',
      path: 'content/home',
      schema: {
        workTitle: fields.text({ label: 'Day to day: title' }),
        workIntro: fields.text({ label: 'Day to day: intro', multiline: true }),
        work: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            stack: fields.array(fields.text({ label: 'Tech' }), { label: 'Tech', itemLabel: (p) => p.value }),
            color: fields.select({
              label: 'Card colour',
              options: [
                { label: 'Blue', value: 'blue' },
                { label: 'Yellow', value: 'sun' },
                { label: 'Pink', value: 'pink' },
                { label: 'Mint', value: 'mint' },
                { label: 'White', value: 'white' },
              ],
              defaultValue: 'white',
            }),
          }),
          { label: 'What I work on', itemLabel: (p) => p.fields.title.value },
        ),
      },
    }),

    about: singleton({
      label: 'About page',
      path: 'content/about',
      format: { contentField: 'body' },
      schema: {
        title: fields.text({ label: 'Title' }),
        facts: fields.array(
          fields.object({ label: fields.text({ label: 'Label' }), value: fields.text({ label: 'Value' }) }),
          { label: 'Quick facts', itemLabel: (p) => `${p.fields.label.value}: ${p.fields.value.value}` },
        ),
        skills: fields.array(
          fields.object({
            group: fields.text({ label: 'Group' }),
            items: fields.array(fields.text({ label: 'Skill' }), { label: 'Skills', itemLabel: (p) => p.value }),
          }),
          { label: 'Skills', itemLabel: (p) => p.fields.group.value },
        ),
        body: fields.markdoc({ label: 'Story' }),
      },
    }),
  },

  collections: {
    projects: collection({
      label: 'Projects',
      slugField: 'title',
      path: 'content/projects/*',
      format: { contentField: 'body' },
      columns: ['title', 'order'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        tagline: fields.text({ label: 'One-line tagline' }),
        summary: fields.text({ label: 'Summary', multiline: true }),
        order: fields.integer({ label: 'Order', defaultValue: 1 }),
        featured: fields.checkbox({ label: 'Show on home page', defaultValue: true }),
        labels: fields.array(fields.text({ label: 'Label' }), { label: 'Labels (e.g. Open source, Apache-2.0)', itemLabel: (p) => p.value }),
        color: fields.select({
          label: 'Accent',
          options: [
            { label: 'Pink', value: 'pink' },
            { label: 'Yellow', value: 'sun' },
            { label: 'Mint', value: 'mint' },
            { label: 'Blue', value: 'blue' },
          ],
          defaultValue: 'pink',
        }),
        repo: fields.url({ label: 'Repository URL' }),
        npm: fields.url({ label: 'npm URL' }),
        install: fields.text({ label: 'Install / run command' }),
        stack: fields.array(fields.text({ label: 'Tech' }), { label: 'Built with', itemLabel: (p) => p.value }),
        features: fields.array(fields.text({ label: 'Feature' }), { label: 'What it does', itemLabel: (p) => p.value }),
        facts: fields.array(
          fields.object({ value: fields.text({ label: 'Value' }), label: fields.text({ label: 'Label' }) }),
          { label: 'Facts', itemLabel: (p) => p.fields.value.value },
        ),
        video: fields.object(
          {
            file: fields.file({ label: 'MP4 file', directory: 'public/videos/projects', publicPath: '/videos/projects/' }),
            poster: fields.image({ label: 'Cover image', directory: 'public/images/projects', publicPath: '/images/projects/' }),
            captions: fields.file({ label: 'Captions (.vtt)', directory: 'public/videos/projects', publicPath: '/videos/projects/' }),
            caption: fields.text({ label: 'Text under the video', multiline: true }),
            uploadedOn: fields.date({ label: 'Uploaded on', description: 'Used by Google for video results.' }),
          },
          { label: 'Demo video' },
        ),
        screenshots: fields.array(
          fields.object({
            image: fields.image({ label: 'Image', directory: 'public/images/projects', publicPath: '/images/projects/' }),
            tab: fields.text({ label: 'Tab label' }),
            caption: fields.text({ label: 'Caption', multiline: true }),
          }),
          { label: 'Screenshots', itemLabel: (p) => p.fields.tab.value },
        ),
        demo: fields.select({
          label: 'Interactive demo',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Voizy call flow diagram', value: 'voizy-architecture' },
            { label: 'stemit terminal + mixer', value: 'stemit-mixer' },
          ],
          defaultValue: 'none',
        }),
        body: fields.markdoc({ label: 'Write-up' }),
      },
    }),

    posts: collection({
      label: 'Blog posts',
      slugField: 'title',
      path: 'content/posts/*',
      format: { contentField: 'body' },
      entryLayout: 'content',
      columns: ['title', 'publishedAt'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        summary: fields.text({ label: 'Summary', multiline: true }),
        publishedAt: fields.date({ label: 'Published on', validation: { isRequired: true } }),
        tags: fields.array(fields.text({ label: 'Tag' }), { label: 'Tags', itemLabel: (p) => p.value }),
        draft: fields.checkbox({ label: 'Draft (hidden from the site)', defaultValue: false }),
        originalUrl: fields.url({ label: 'Originally published at' }),
        body: fields.markdoc({
          label: 'Body',
          options: { image: { directory: 'public/images/posts', publicPath: '/images/posts/' } },
        }),
      },
    }),
  },
});
