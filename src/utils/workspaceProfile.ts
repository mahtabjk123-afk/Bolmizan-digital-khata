export type WorkspaceProfileField = 'name' | 'language';

type ProfileStorage = Pick<Storage, 'getItem' | 'setItem'>;

const profileSettingKey = (role: string, field: WorkspaceProfileField) =>
  `bm_profile_${role}_${field}`;

export function readWorkspaceProfileSetting(
  storage: ProfileStorage,
  role: string,
  field: WorkspaceProfileField,
  fallback: string,
): string {
  const value = storage.getItem(profileSettingKey(role, field));
  return value?.trim() || fallback;
}

export function writeWorkspaceProfileSetting(
  storage: ProfileStorage,
  role: string,
  field: WorkspaceProfileField,
  value: string,
): void {
  storage.setItem(profileSettingKey(role, field), value);
}
