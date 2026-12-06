import { LakheyMask } from "@/components/preview/art";

export default function Loading() {
  return (
    <div className="ls-loader" role="status">
      <LakheyMask size={96} />
      <p>
        <span lang="ne">पर्दा उठ्दैछ…</span>
        <span>Curtain rising…</span>
      </p>
    </div>
  );
}
