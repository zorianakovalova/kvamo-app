import { Redirect } from 'expo-router';

/** Search now lives in place on the Library tab (Figma 03–05); old links land there. */
export default function SearchRedirect() {
  return <Redirect href="/library" />;
}
