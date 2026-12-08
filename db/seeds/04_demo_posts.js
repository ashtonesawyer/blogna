/* eslint-disable camelcase */
import { randomBytes } from 'node:crypto';
import argon2 from 'argon2';

const DEMO_AUTHORS = [
  {
    previousEmail: 'demo.maya@blogna.invalid',
    email: 'literally.ryan@blogna.invalid',
    fullname: 'Literally Ryan Gosling',
    posts: [
      {
        title: "A beginner's guide to React components",
        content:
          'Yesterday I thought a component was something you just jammed into one of those PC box things. Today I made a button, a navigation bar, and a post preview. Character development? Absolutely.\n\nGive each component one job, pass props like spare sunglasses, and use state for things that change. Composition brings the whole Dreamhouse together. If your button works, celebrate. If it does not, take a breath. You are still Kenough.',
      },
      {
        title: 'Small habits that make studying easier',
        content:
          'Today I faced something scarier than a bad beach day: the syllabus. My first plan was to stare confidently at the laptop. Incredible posture. Very little progress.\n\nNow I pick one small task, study for twenty minutes, and write down where to start next. Highlighters are optional. Water and breaks are encouraged. You do not have to understand the entire semester tonight. One page of progress is a very respectable Ken move.',
      },
    ],
  },
  {
    previousEmail: 'demo.jordan@blogna.invalid',
    email: 'kenough.already@blogna.invalid',
    fullname: 'Kenough Already',
    posts: [
      {
        title: 'Finding quiet hiking trails near Portland',
        content:
          'I arrived at the trailhead with a water bottle, excellent walking shoes, and the confidence of a man who had definitely read the map. Reader, I had read half the map.\n\nThe real upgrade was slowing down, staying on the marked trail, and enjoying the trees. Check the weather and trail notices before leaving. Being outdoors is great; getting home comfortably is an even better accessory. Hiking Ken recommends snacks.',
      },
      {
        title: 'A rainy afternoon with a good book',
        content:
          'Rain cancelled my outdoor plans, so I became Cozy Reading Ken. The setup: one book, one mug of tea, and a blanket with unreasonable confidence in its own softness.\n\nI am alternating surf guides with short stories (currently on The Tell-Tale Heart). Writing down a few thoughts helps me remember characters and gives the book club something to discuss besides my impressive bookmark collection. No spoilers in the Mojo Dojo reading corner, please (snacks are always welcome :) ).',
      },
    ],
  },
  {
    previousEmail: 'demo.alex@blogna.invalid',
    email: 'mojo.dojo.coder@blogna.invalid',
    fullname: 'Mojo Dojo Coder',
    posts: [
      {
        title: 'Five simple weeknight meals',
        content:
          'The Mojo Dojo kitchen has entered its meal-prep era. Last week I called crackers a balanced dinner because I held the plate level. We are growing.\n\nThis week the lineup is rice bowls, vegetable pasta, soup, tacos, and omelets. Prep a few vegetables, use what you already have, and save leftovers for lunch. Nobody needs to cook a five-course banquet on a Tuesday. Feeding yourself counts as leading-role behavior.',
      },
    ],
  },
];

export const seed = async function seed(knex) {
  //Generate unknown password instead of publishing demo login credentials
  const passwordHash = await argon2.hash(randomBytes(32).toString('hex'));

  await knex.transaction(async (trx) => {
    //Rename earlier demo accounts whilst preserving their IDs and existing posts
    await Promise.all(
      DEMO_AUTHORS.filter((author) => author.previousEmail).map(
        ({ previousEmail, email, fullname }) =>
          trx('users').where('email', previousEmail).update({ email, fullname }),
      ),
    );

    //Add missing demo accounts without changing existing passwords
    await trx('users')
      .insert(
        DEMO_AUTHORS.map(({ email, fullname }) => ({
          email,
          fullname,
          passwd_hash: passwordHash,
        })),
      )
      .onConflict('email')
      .ignore();

    const authors = await trx('users')
      .whereIn(
        'email',
        DEMO_AUTHORS.map((author) => author.email),
      )
      .select('id', 'email');

    //Use the actual database IDs for each Kauthor (Ken-Author)
    const authorIds = new Map(authors.map((author) => [author.email, author.id]));

    const posts = DEMO_AUTHORS.flatMap((author) =>
      author.posts.map((post) => ({
        ...post,
        author_id: authorIds.get(author.email),
      })),
    );

    // Match existing titles so revised text keeps its post IDs and comments.
    const existing = await trx('posts')
      .whereIn('author_id', [...authorIds.values()])
      .select('id', 'author_id', 'title', 'content');

    const existingByKey = new Map(existing.map((post) => [`${post.author_id}:${post.title}`, post]));

    await Promise.all(
      posts.map((post) => {
        const savedPost = existingByKey.get(`${post.author_id}:${post.title}`);

        if (!savedPost) {
          return trx('posts').insert(post);
        }

        //Leave unchanged stories and their timestamps alone
        if (savedPost.content === post.content) return null;

        //Refresh changed demo text whilst retaining its publication date
        return trx('posts').where('id', savedPost.id).update({
          content: post.content,
          updated_at: trx.fn.now(0),
        });
      }),
    );
  });
};
