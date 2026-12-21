import assert from "node:assert/strict";
import test from "node:test";
import { deviceType, isBot, publicPath, trafficSource } from "../lib/analytics.ts";

test("UTM source overrides the referral and unknown campaigns are bounded", () => {
  assert.equal(trafficSource("instagram", "https://google.com/", "portfolio.example.com"), "Instagram");
  assert.equal(trafficSource(" LINKEDIN ", "", "portfolio.example.com"), "LinkedIn");
  assert.equal(trafficSource("sensitive free text", "", "portfolio.example.com"), "Other campaign");
  assert.equal(trafficSource("resume", "", "portfolio.example.com"), "Resume");
});
test("referral detection recognizes actual platform domains, not lookalikes", () => {
  assert.equal(trafficSource(null, "https://l.instagram.com/?private=abc", "portfolio.example.com"), "Instagram");
  assert.equal(trafficSource(null, "https://www.google.co.in/", "portfolio.example.com"), "Google");
  assert.equal(trafficSource(null, "https://github.com/user", "portfolio.example.com"), "GitHub");
  assert.equal(trafficSource(null, "https://instagram.com.example.org", "portfolio.example.com"), "Other referral");
  assert.equal(trafficSource(null, "https://portfolio.example.com/work", "portfolio.example.com"), "Direct / unknown");
  assert.equal(trafficSource(null, "", "portfolio.example.com"), "Direct / unknown");
});
test("analytics accepts only known public page paths", () => {
  for (const path of ["/", "/work", "/work/drive-risk", "/about", "/contact", "/privacy", "/photography", "/video"]) assert.equal(publicPath(path), true, path);
  for (const path of ["/admin", "/api/enquiry", "/work/a?email=a", "/work/a/b", "https://example.com", "/about#contact"]) assert.equal(publicPath(path), false, path);
});
test("device grouping and common robot filters", () => {
  assert.equal(deviceType("Mozilla iPhone Mobile"), "Mobile");
  assert.equal(deviceType("Mozilla iPad"), "Tablet");
  assert.equal(deviceType("Mozilla Android 14"), "Tablet");
  assert.equal(deviceType("Mozilla Android 14 Mobile"), "Mobile");
  assert.equal(deviceType("Mozilla Windows Chrome"), "Desktop");
  assert.equal(isBot("Mozilla Googlebot/2.1"), true);
  assert.equal(isBot("Mozilla FacebookExternalHit/1.1"), true);
  assert.equal(isBot("Mozilla Windows Chrome"), false);
});
