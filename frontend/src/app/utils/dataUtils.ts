const API_URL = process.env.EXPO_PUBLIC_LOCAL_API_URL;

export async function isBackendConnected(): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/api/health`, {
      method: "GET",
    });

    return true;
  } catch {
    return false;
  }
}

export async function useDemoData<T>(demoData: T): Promise<T | null> {
  return (await isBackendConnected()) ? null : demoData;
}
