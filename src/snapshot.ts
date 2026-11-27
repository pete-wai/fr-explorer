import snapshotUrl from "./generated.json?url";

const response = await fetch(snapshotUrl);
if (!response.ok) throw new Error("Unable to load the CR26 rule snapshot.");
export default await response.json();
