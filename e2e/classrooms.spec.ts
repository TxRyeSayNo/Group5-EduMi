import { test, expect } from "@playwright/test";

test("main user flow: create classroom, verify in list, search, and delete", async ({
  page,
}) => {
  const uniqueName = `E2E Classroom ${Date.now()}`;

  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /EduMi Virtual Classroom/i })
  ).toBeVisible();

  // 1. Create a new classroom using accessible label & role locators
  await page.getByLabel(/Tên lớp học/i).fill(uniqueName);
  await page.getByLabel(/Môn học/i).selectOption("Tin học");
  await page.getByLabel(/Khối lớp/i).selectOption("Đại học");
  await page.getByRole("button", { name: "Tạo lớp học" }).click();

  // 2. Verify classroom appears in the list
  const card = page.getByRole("article").filter({ hasText: uniqueName });
  await expect(card).toBeVisible();

  // 3. Verify search finds it (US-04)
  const searchInput = page.getByLabel("Search classrooms");
  await searchInput.fill(uniqueName);
  await expect(card).toBeVisible();

  // 4. Delete the classroom (accept window.confirm dialog) and verify removal
  page.once("dialog", (dialog) => dialog.accept());
  await card.getByRole("button", { name: "Xóa lớp" }).click();
  await expect(page.getByText(uniqueName)).toHaveCount(0);
});
