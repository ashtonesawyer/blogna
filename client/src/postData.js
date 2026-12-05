//Validate the record IDs and author metadata
const isRecord = function isRecord(value) {
  return Boolean(
    value &&
    Number.isSafeInteger(value.id) &&
    value.id > 0 &&
    (value.authorName === undefined ||
      value.authorName === null ||
      typeof value.authorName === 'string') &&
    (value.createdAt === undefined ||
      value.createdAt === null ||
      typeof value.createdAt === 'string'),
  );
};

const isComment = function isComment(value) {
  return isRecord(value) && typeof value.content === 'string';
};

export const isPostResponse = function isPostResponse(data) {
  const post = data?.post;

  return isRecord(post) && typeof post.title === 'string' && typeof post.content === 'string';
};

export const isCommentsResponse = function isCommentsResponse(data) {
  return Array.isArray(data?.comments) && data.comments.every(isComment);
};

export const isCommentResponse = function isCommentResponse(data) {
  return isComment(data?.comment);
};
