import assert from "node:assert/strict";
import test from "node:test";
import {
  getPropertyImageErrorCode,
  PROPERTY_IMAGE_MAX_BYTES,
  PROPERTY_PHOTO_MAX_COUNT,
  validatePropertyImageBatch,
} from "../utils/property-image-validation.ts";
import {
  existingPhotosToGalleryItems,
  galleryItemsToMediaTokens,
  galleryItemsToPhotoUrls,
  galleryPendingFiles,
  hasDuplicatePropertyImageFiles,
} from "../utils/property-gallery.ts";
import { toPropertyWritePayload } from "../mappers/landlord-property.mapper.ts";

function imageFile(
  name,
  type,
  size = 4,
) {
  return new File([new Uint8Array(size)], name, { type });
}

test("property image validation accepts the supported formats and extensions", () => {
  for (const [name, type] of [
    ["photo.jpg", "image/jpeg"],
    ["photo.jpeg", "image/jpg"],
    ["photo.png", "image/png"],
    ["photo.webp", "image/webp"],
    ["photo.gif", "image/gif"],
  ]) {
    assert.equal(getPropertyImageErrorCode(imageFile(name, type)), null);
  }
});

test("property image validation rejects unsupported declarations and mismatched extensions", () => {
  assert.equal(
    getPropertyImageErrorCode(imageFile("photo.svg", "image/svg+xml")),
    "unsupportedType",
  );
  assert.equal(
    getPropertyImageErrorCode(imageFile("photo.pdf", "application/pdf")),
    "unsupportedType",
  );
  assert.equal(
    getPropertyImageErrorCode(imageFile("photo.jpg", "image/png")),
    "typeMismatch",
  );
  assert.equal(
    getPropertyImageErrorCode(imageFile("photo.png", "image/jpeg")),
    "typeMismatch",
  );
});

test("property image validation rejects empty and oversized files", () => {
  assert.equal(getPropertyImageErrorCode(imageFile("photo.jpg", "image/jpeg", 0)), "emptyFile");
  assert.equal(
    getPropertyImageErrorCode(
      imageFile("photo.jpg", "image/jpeg", PROPERTY_IMAGE_MAX_BYTES + 1),
    ),
    "fileTooLarge",
  );
});

test("property image batch validation counts retained photos toward the ceiling", () => {
  const files = [imageFile("photo.jpg", "image/jpeg")];
  assert.equal(validatePropertyImageBatch(files, PROPERTY_PHOTO_MAX_COUNT), null);
  assert.equal(
    validatePropertyImageBatch(files, PROPERTY_PHOTO_MAX_COUNT + 1),
    "tooManyFiles",
  );
});

test("gallery items retain existing photos and only expose tokens for uploads", () => {
  const existing = existingPhotosToGalleryItems([
    "https://cdn.example.com/one.jpg",
    "https://cdn.example.com/two.jpg",
  ]);
  const items = [
    ...existing,
    { id: "pending-1", url: "blob:preview", file: imageFile("new.jpg", "image/jpeg") },
    { id: "uploaded-1", url: "https://cdn.example.com/three.jpg", token: "signed-token" },
  ];

  assert.deepEqual(galleryItemsToPhotoUrls(items), [
    "https://cdn.example.com/one.jpg",
    "https://cdn.example.com/two.jpg",
    "blob:preview",
    "https://cdn.example.com/three.jpg",
  ]);
  assert.deepEqual(galleryItemsToMediaTokens(items), ["signed-token"]);
  assert.equal(galleryPendingFiles(items).length, 1);
  assert.equal(galleryItemsToMediaTokens(existing).length, 0);
});

test("duplicate detection compares file content, not metadata", async () => {
  const first = imageFile("photo.jpg", "image/jpeg", 4);
  const identical = imageFile("photo.jpg", "image/jpeg", 4);
  const different = new File([new Uint8Array([9, 8, 7, 6])], "photo.jpg", { type: "image/jpeg" });
  assert.equal(await hasDuplicatePropertyImageFiles([first, identical]), true);
  assert.equal(await hasDuplicatePropertyImageFiles([first, different]), false);
});

test("property write payload uses the backend field names and limits", () => {
  const payload = toPropertyWritePayload(
    {
      name: "  Kimironko Heights ",
      type: "APARTMENT",
      bedrooms: 2,
      bathrooms: 1,
      expectedMonthlyRentRwf: 250000,
      securityDepositRwf: 0,
      description: "Two bedroom home",
      amenities: ["Parking", "WiFi"],
      groupId: null,
    },
    {
      address: " KG 123 St ",
      city: " Kigali ",
      province: " Kigali City ",
      district: " gasabo ",
      sector: " Kimironko ",
      mode: "STANDALONE",
      photos: ["https://cdn.example.com/one.jpg"],
      mediaTokens: ["signed-token"],
      hasParking: true,
      hasWifi: true,
    },
    { includeMode: true },
  );

  assert.equal(payload.property_type, "APARTMENT");
  assert.equal(payload.type, undefined);
  assert.equal(payload.location, undefined);
  assert.equal(payload.status, undefined);
  assert.equal(payload.district, "GASABO");
  assert.equal(payload.mode, "STANDALONE");
  assert.deepEqual(payload.property_photos, ["https://cdn.example.com/one.jpg"]);
  assert.deepEqual(payload.property_media, ["signed-token"]);
  assert.equal(payload.monthlyRent, 250000);
  assert.equal(payload.hasParking, true);
  assert.equal(payload.hasWifi, true);
});

test("Similar-building write payload includes shared defaults without mode conversion", () => {
  const payload = toPropertyWritePayload(
    {
      name: "Building A",
      type: "APARTMENT",
      bedrooms: 3,
      bathrooms: 2,
      expectedMonthlyRentRwf: 900000,
      amenities: [],
    },
    {
      address: "KG 11 St",
      city: "Kigali",
      province: "Kigali City",
      district: "Kicukiro",
      mode: "MULTI_UNIT",
      unitListingMode: "SIMILAR",
      declaredUnitCount: 8,
      photos: ["https://cdn.example.com/one.jpg"],
    },
  );

  assert.equal(payload.mode, undefined);
  assert.equal(payload.bedrooms, 3);
  assert.equal(payload.bathrooms, 2);
  assert.equal(payload.monthlyRent, 900000);
  assert.equal(payload.unitListingMode, "SIMILAR");
  assert.equal(payload.declaredUnitCount, 8);
  assert.equal(payload.property_media, undefined);
  assert.equal(payload.district, "KICUKIRO");
});

test("Different-building profile payload omits unit rental defaults", () => {
  const payload = toPropertyWritePayload(
    { name: "Private Building", type: "APARTMENT", bedrooms: 3, bathrooms: 2, expectedMonthlyRentRwf: 900000, amenities: [] },
    { address: "KG 11 St", city: "Kigali", province: "Kigali City", district: "Kicukiro", mode: "MULTI_UNIT", unitListingMode: "DIFFERENT", declaredUnitCount: 8, photos: [] },
  );
  assert.equal(payload.bedrooms, undefined);
  assert.equal(payload.bathrooms, undefined);
  assert.equal(payload.monthlyRent, undefined);
  assert.deepEqual(payload.property_photos, []);
});
