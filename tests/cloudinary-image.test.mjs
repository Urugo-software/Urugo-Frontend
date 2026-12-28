import assert from "node:assert/strict";
import test from "node:test";
import { isCloudinaryImageUrl } from "../utils/cloudinary-image.ts";

test("isCloudinaryImageUrl matches only HTTPS res.cloudinary.com URLs", () => {
  assert.equal(isCloudinaryImageUrl("https://res.cloudinary.com/demo/image/upload/v1/home.jpg"), true);
  assert.equal(isCloudinaryImageUrl("  https://res.cloudinary.com/abc/photo.webp  "), true);
  assert.equal(isCloudinaryImageUrl("http://res.cloudinary.com/demo/image/upload/v1/home.jpg"), false);
  assert.equal(isCloudinaryImageUrl("https://evil.com/res.cloudinary.com/a.jpg"), false);
  assert.equal(isCloudinaryImageUrl("https://evil.com/?next=https://res.cloudinary.com/a.jpg"), false);
  assert.equal(isCloudinaryImageUrl("https://images.unsplash.com/photo-123"), false);
  assert.equal(isCloudinaryImageUrl("/assets/home/im1.webp"), false);
  assert.equal(isCloudinaryImageUrl(null), false);
  assert.equal(isCloudinaryImageUrl(undefined), false);
  assert.equal(isCloudinaryImageUrl({ src: "/_next/static/media/a.jpg", height: 100, width: 100 }), false);
});
