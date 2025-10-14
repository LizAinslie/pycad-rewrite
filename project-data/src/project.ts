import z from "zod";
import { PART_FILE_REGEX, type Part, type PartLanguage } from "./part";
import {
  BlobReader,
  BlobWriter,
  ZipReader,
  type Entry,
  type FileEntry,
} from "@zip.js/zip.js";

export interface Project {
  manifest: ProjectManifest;
  parts: Part[];
}

const ProjectManifestSchema = z.object({
  name: z.string(),
});

export type ProjectManifest = z.infer<typeof ProjectManifestSchema>;

function projectZipValid(entries: Entry[]): Boolean {
  let manifestExists = false;
  let partsFolderExists = false;

  for (const entry of entries) {
    if (!entry.directory && entry.filename === "project.json")
      manifestExists = true;

    if (entry.directory && entry.filename === "parts") partsFolderExists = true;
  }

  return manifestExists && partsFolderExists;
}

async function loadTextFileEntry(entry: FileEntry): Promise<string> {
  const data = await entry.getData(new BlobWriter());
  return await data.text();
}

async function parseManifest(entry: FileEntry): Promise<ProjectManifest> {
  return ProjectManifestSchema.parse(await loadTextFileEntry(entry));
}

export async function loadProject(zipData: Blob): Promise<Project> {
  let manifest: ProjectManifest | null = null;
  let parts: Part[] = [];

  const reader = new ZipReader(new BlobReader(zipData));

  const entries = await reader.getEntries();

  if (!projectZipValid(entries)) throw "Project zip invalid";

  for (const entry of entries) {
    if (!entry.directory && entry.filename === "project.json")
      manifest = await parseManifest(entry);

    if (!entry.directory && entry.filename.match(PART_FILE_REGEX)) {
      const partMatch = entry.filename.match(PART_FILE_REGEX);

      if (partMatch && partMatch.groups) {
        parts.push({
          name: partMatch.groups.partName,
          source: await loadTextFileEntry(entry),
          language: partMatch.groups.partLanguage as PartLanguage,
        });
      }
    }
  }

  if (!manifest) throw "Manifest failed to load";

  return {
    manifest,
    parts,
  };
}
