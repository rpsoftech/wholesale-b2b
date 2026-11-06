import { successResponse } from "../../utils/responseHandler.js";
import { getPublished, getForAdmin, saveDraft, publish, discardDraft, getLegalNav } from "./pageContentService.js";
import { slugParamSchema, saveDraftSchema, publishSchema } from "./pageContentValidator.js";

const who = (req) => req.admin?.name || req.admin?.email || null;

export async function publicGet(req, res, next) {
  try {
    const { slug } = slugParamSchema.parse(req.params);
    const data = await getPublished(slug);
    // Always revalidate so a publish shows up on the next page load; Express's
    // ETag turns unchanged content into a cheap 304.
    res.set("Cache-Control", "no-cache");
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function publicLegalNav(req, res, next) {
  try {
    res.set("Cache-Control", "no-cache");
    return successResponse(res, 200, "OK", await getLegalNav());
  } catch (err) {
    next(err);
  }
}

export async function adminGet(req, res, next) {
  try {
    const { slug } = slugParamSchema.parse(req.params);
    return successResponse(res, 200, "OK", await getForAdmin(slug));
  } catch (err) {
    next(err);
  }
}

export async function adminSaveDraft(req, res, next) {
  try {
    const { slug } = slugParamSchema.parse(req.params);
    const { content } = saveDraftSchema.parse(req.body);
    return successResponse(res, 200, "Draft saved", await saveDraft(slug, content, who(req)));
  } catch (err) {
    next(err);
  }
}

export async function adminPublish(req, res, next) {
  try {
    const { slug } = slugParamSchema.parse(req.params);
    const { content } = publishSchema.parse(req.body ?? {});
    return successResponse(res, 200, "Published", await publish(slug, content, who(req)));
  } catch (err) {
    next(err);
  }
}

export async function adminDiscard(req, res, next) {
  try {
    const { slug } = slugParamSchema.parse(req.params);
    return successResponse(res, 200, "Draft discarded", await discardDraft(slug, who(req)));
  } catch (err) {
    next(err);
  }
}
