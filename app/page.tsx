import BeforeAfterSlider from "../components/BeforeAfterSlider";

export default function Page() {
  return (
    <main>
      <div className="header">
        <div>
          <div className="title">Foto Slider</div>
          <div className="subtitle">Ziehe zwei Bilder hierher und nutze den vertikalen Regler für den Vorher/Nachher-Vergleich.</div>
        </div>
      </div>

      <BeforeAfterSlider />
    </main>
  );
}
