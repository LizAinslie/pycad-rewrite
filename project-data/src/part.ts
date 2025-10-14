export const enum PartLanguage {
  PYTHON = "py",
  LUA = "lua",
}

export const PART_FILE_REGEX =
  /^parts\/(?<partName>[a-zA-Z0-9_-]+)\.(?<partLanguage>py|lua)$/gi;

export interface Part {
  name: string;
  source: string;
  language: PartLanguage;
}
