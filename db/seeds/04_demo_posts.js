/* Database columns use snake_case */
/* eslint-disable camelcase */
import { randomBytes } from 'node:crypto';
import argon2 from 'argon2';

const DEMO_AUTHORS = [
  {
    email: 'literally.ryan@blogna.invalid',
    fullname: 'LITERALLY Ryan Gosling',
    posts: [
      {
        title: "A beginner's guide to React components",
        content:
          'Yesterday I thought a component was something you put in a computer. Today I made a button, a navigation bar, and a post preview. Character development? Absolutely.\n\nGive each component one job, pass props like spare sunglasses, and use state for things that change. Composition brings the whole Dreamhouse together. If your button works, celebrate. If it does not, take a breather. After all, YOU are still Kenough.',
      },
      {
        title: 'Small habits that make studying easier',
        content:
          'Today I faced something scarier than a bad beach day: reading the syllabus. My first plan was to stare confidently at the laptop until the information made sense. Incredible posture and looks. Very little progress.\n\nNow I pick one small task, study for twenty minutes, and write down where to start next. Highlighters are optional. Water and breaks are encouraged. You do not have to understand the entire semester tonight. One page of progress is a very respectable Ken move.',
      },
    ],
  },
  {
    email: 'kenough.already@blogna.invalid',
    fullname: 'Kenough Already',
    posts: [
      {
        title: 'Finding quiet hiking trails near Portland',
        content:
          'I arrived at the trailhead with a water bottle, excellent walking shoes, and the confidence of a man who had definitely read the map. (Because REAL Kens dont read maps).\n\nThe real upgrade was slowing down, staying on the marked trail, and enjoying the trees. Check the weather and trail notices before leaving. Being outdoors is great; getting home comfortably is an even more sublime.',
      },
      {
        title: 'A rainy afternoon with a good book',
        content:
          'Rain cancelled my outdoor plans, so I became Cozy Reading Ken. The setup: one book, one mug of tea, and a blanket with unreasonable confidence in its own softness.\n\nI am alternating surfing guides with short stories (currently on the Little Engine that Could). Writing down a few thoughts helps me remember characters and gives the book club something to discuss besides my impressive bookmark collection. No spoilers in the Mojo Dojo reading corner, please. (Snacks are always welcome.)',
      },
    ],
  },
  {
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
    // Rename earlier demo accounts while preserving their IDs and existing posts.
    await Promise.all(
      DEMO_AUTHORS.filter((author) => author.previousEmail).map(
        ({ previousEmail, email, fullname }) =>
          trx('users').where('email', previousEmail).update({ email, fullname }),
      ),
    );

    //Add missing demo acts without changing existing passwords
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

    // Use the actual database IDs for each author.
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

    const existingByKey = new Map(
      existing.map((post) => [`${post.author_id}:${post.title}`, post]),
    );

    await Promise.all(
      posts.map((post) => {
        const savedPost = existingByKey.get(`${post.author_id}:${post.title}`);

        if (!savedPost) {
          return trx('posts').insert(post);
        }

        // Leave unchanged stories and their timestamps alone.
        if (savedPost.content === post.content) return null;

        // Refresh changed demo text while retaining its publication date.
        return trx('posts')
          .where('id', savedPost.id)
          .update({
            content: post.content,
            updated_at: trx.fn.now(0),
          });
      }),
    );
  });
};
