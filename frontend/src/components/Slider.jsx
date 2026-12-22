const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

const slides = [
  { image: photo('1522574836576-3fd624dc84d1'), titre: 'Roses de saison', sousTitre: 'Le classique romantique, livré où vous voulez' },
  { image: photo('1456415333674-42b11b9f5b7b'), titre: 'Tulipes du printemps', sousTitre: 'Des couleurs vives pour égayer la journée' },
  { image: photo('1552174965-c6616f62fc4f'), titre: 'Compositions tendres', sousTitre: 'Roses et pivoines, préparées à la main' },
];

export default function Slider() {
  return (
    <div id="slider" className="carousel slide carousel-fade hero" data-bs-ride="carousel">
      <div className="carousel-inner">
        {slides.map((s, i) => (
          <div key={s.titre} className={'carousel-item' + (i === 0 ? ' active' : '')}>
            <img src={s.image} className="d-block w-100" alt={s.titre} />
            <div className="carousel-caption">
              <h5>{s.titre}</h5>
              <p>{s.sousTitre}</p>
            </div>
          </div>
        ))}
      </div>
      <button className="carousel-control-prev" type="button" data-bs-target="#slider" data-bs-slide="prev">
        <span className="carousel-control-prev-icon"></span>
      </button>
      <button className="carousel-control-next" type="button" data-bs-target="#slider" data-bs-slide="next">
        <span className="carousel-control-next-icon"></span>
      </button>
    </div>
  );
}
