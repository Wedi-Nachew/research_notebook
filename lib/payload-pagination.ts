/**
 * Publishes every page of a Payload collection query.
 *
 * Payload's `find` is paginated. Callers that need a complete set (for example
 * a dropdown or the traceability matrix) must keep walking pages instead of
 * relying on one large `limit`, which silently truncates once the collection
 * grows past that limit.
 */
export async function collectAllPages<TDoc>(
  findPage: (page: number) => Promise<{
    docs: TDoc[];
    hasNextPage: boolean;
  }>,
): Promise<TDoc[]> {
  const docs: TDoc[] = [];
  let page = 1;

  while (true) {
    const result = await findPage(page);
    docs.push(...result.docs);

    if (!result.hasNextPage || result.docs.length === 0) {
      break;
    }

    page += 1;
  }

  return docs;
}
