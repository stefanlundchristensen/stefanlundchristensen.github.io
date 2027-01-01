# Writing index

A visitor browses all published essays.

Script: [`journeys/writing.spec.mjs`](../journeys/writing.spec.mjs)

## Steps

1. From `/`, choose "Writing" in the header.
2. Read each entry's description under its title.
3. Request every essay in the list.
4. Open the first one; its page shows the same description under the title.

## Proof

- Every entry shows a description under its title.
- Every listed essay answers 200, and the first opens with the right title and the same description.
- No post marked `draft: true` is listed, and each draft's address answers 404.

## Good to know

- If a draft shows up, fix the filter. Do not publish the draft to make this pass.
