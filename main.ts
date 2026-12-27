import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROUND_SLUG = "boost-x-daily-20261226-2000";
const QUOTE_URL_PATTERN = /^https:\/\/x\.com\/S1guzam\/status\/(\d+)$/;

const EXPECTED_POSTS = [
  {
    quoteId: "2137008070823931927",
    targetId: "2136913656755486731",
    playCode: "makefun-fountain-arena-donut",
  },
  {
    quoteId: "2137008377985437954",
    targetId: "2136913966940979525",
    playCode: "makefun-raft-anemone-goblet",
  },
  {
    quoteId: "2137008661956563406",
    targetId: "2137005203589406988",
    playCode: "makefun-sunset-coin-chess",
  },
  {
    quoteId: "2137008949962678370",
    targetId: "2137005479901679721",
    playCode: "makefun-tomato-topaz-horizon",
  },
];

function fail(message: string): never {
  process.stderr.write(`Validation failed: ${message}\n`);
  process.exitCode = 1;
  throw new Error(message);
}

function getDirectories() {
  return {
    source: process.env.MAKEFUN_BOT_DIR || "/bot",
    output: process.env.MAKEFUN_OUTPUT_DIR || "/output",
  };
}

function parsePosts(text: string): string[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    fail("POSTS.json must contain valid JSON.");
  }

  if (!data || typeof data !== "object" || !("posts" in data)) {
    fail("POSTS.json must contain a posts array.");
  }
  const posts = (data as { posts: unknown }).posts;
  if (!Array.isArray(posts) || posts.length !== EXPECTED_POSTS.length) {
    fail(`posts must be an array of exactly ${EXPECTED_POSTS.length} entries.`);
  }
  if (!posts.every((post) => typeof post === "string")) {
    fail("Every post entry must be a string URL.");
  }
  return posts;
}

function extractPostId(url: string, position: number): string {
  const match = QUOTE_URL_PATTERN.exec(url);
  if (!match) {
    fail(`Post ${position + 1} must be an exact S1guzam status URL.`);
  }
  return match[1];
}

function checkIds(ids: string[]): void {
  const seen = new Set<string>();
  let previous: bigint | undefined;

  ids.forEach((id, index) => {
    if (seen.has(id)) {
      fail(`Post ${index + 1} repeats an earlier quote post id.`);
    }
    seen.add(id);

    const numericId = BigInt(id);
    // Scoring follows the supplied posting sequence, so compare ids numerically.
    if (previous !== undefined && numericId <= previous) {
      fail(`Post ${index + 1} is not later than the preceding post.`);
    }
    previous = numericId;
  });
}

function checkExpectedIds(ids: string[]): void {
  ids.forEach((id, index) => {
    const expected = EXPECTED_POSTS[index];
    // Position binds each quote to its challenge target and play code for scoring.
    if (id !== expected.quoteId) {
      fail(
        `Post ${index + 1} has quote id ${id}; expected ${expected.quoteId} ` +
          `for target ${expected.targetId} and code ${expected.playCode}.`,
      );
    }
  });
}

async function readSourcePosts(sourceDirectory: string): Promise<string[]> {
  const sourcePath = join(sourceDirectory, "POSTS.json");
  let text: string;
  try {
    text = await readFile(sourcePath, "utf8");
  } catch {
    fail(`Could not read ${sourcePath}.`);
  }
  return parsePosts(text);
}

async function writeVerifiedPosts(
  outputDirectory: string,
  posts: string[],
): Promise<void> {
  await mkdir(outputDirectory, { recursive: true });
  const outputPath = join(outputDirectory, "POSTS.json");
  await writeFile(outputPath, `${JSON.stringify({ posts }, null, 2)}\n`, "utf8");
}

async function validateEntry(): Promise<void> {
  const directories = getDirectories();
  const posts = await readSourcePosts(directories.source);
  const ids = posts.map((url, index) => extractPostId(url, index));

  checkIds(ids);
  checkExpectedIds(ids);
  await writeVerifiedPosts(directories.output, posts);

  process.stdout.write(
    `Validated ${posts.length} posts for round ${ROUND_SLUG}.\n`,
  );
}

validateEntry().catch((error: unknown) => {
  if (process.exitCode !== 1) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`Validation failed: ${message}\n`);
    process.exitCode = 1;
  }
});
