# 更新记录 / Change notes

每个 PR 新增一个自己的文件，不要改别人的文件，也不要再往 `scripts/finishing.py` 或 `design/translations.json` 加内容。构建时会自动合并。
Add one new file per PR. Do not append to `scripts/finishing.py` or `design/translations.json`. The build merges the files.

文件名 / File name: `changes/<date>-<topic>.json`, for example `changes/2026-12-22-homicide-mobile.json`. Use the New York date and lowercase letters, digits and hyphens.

```json
{
  "date": "2026-12-22",
  "zh": "中文更新说明。",
  "en": "English change note.",
  "translations": [["English label", "中文标签"]]
}
```

- `translations` 可省略，只放这次新增的界面文字。Optional. New interface text only.
- 同一天的多条按文件名排序。Notes from the same day are ordered by file name.
- 缺中英文、日期不对，或同一文字出现不同译法时，构建会报错并指出文件。完全相同的译文可以重复。
  The build stops and names the file if a language is missing, a date is wrong, or a text already has a different translation. Identical pairs are fine.
