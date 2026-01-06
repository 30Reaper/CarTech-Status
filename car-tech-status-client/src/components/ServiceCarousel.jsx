import { useState } from "react";

const services = [
  {
    id: 1,
    name: "AutoPro Service",
    city: "Львів",
    address: "вул. Зелена, 45",
    phone: "+380 67 000 11 22",
    hours: "Пн–Сб 9:00–19:00",
    imageUrl:
      "https://imgs.search.brave.com/NWrU8mLalPjxuhOmS_6Ye2Qp-U-m5BaAmsGZdudIQPA/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly93d3cu/bmFwYWNhbmFkYS5j/b20vbWVkaWFzL05B/UEEtQVVUT1BSTy1z/ZXJ2aWNlLWNlbnRl/ci04NDgtRU4tbmV3/LmpwZz9jb250ZXh0/PWJXRnpkR1Z5Zkds/dFlXZGxjM3d4TnpJ/MU5ESjhhVzFoWjJV/dmFuQmxaM3hwYldG/blpYTXZhR1UxTDJo/aE55ODROemszTURZ/eU5EazJNamcyTG1w/d1ozd3pZbUkzT0dZ/NU56aG1Oemt4WlRZ/eVpERXdNamt6WTJO/a1pUY3dNbUkyTnpS/alpqSTBNR0l4WVRr/Mk5qWXlNRGRpWkRC/alpUSTJZMk5pTUdJ/eFptSXo",
  },
  {
    id: 2,
    name: "TurboGarage",
    city: "Київ",
    address: "просп. Перемоги, 120",
    phone: "+380 50 123 45 67",
    hours: "Пн–Нд 8:00–20:00",
    imageUrl:
      "https://imgs.search.brave.com/D35Lf_ZVSBk2XgvDcOv63Rny0qNJQo9XnW-Nj-wfgvw/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9jZG4u/ZWxmZXJzcG90LmNv/bS93cC1jb250ZW50/L3VwbG9hZHMvMjAy/My8xMC8xOS9UdXJi/b2dhcmFnZS1Qb3Jz/Y2hlLTkxMS1JUk9D/LTkzMC1UdXJiby1H/ci4tQi0xMTgtc2Nh/bGVkLmpwZw",
  },
  {
    id: 3,
    name: "DriveTech Service",
    city: "Луцьк",
    address: "вул. Автодорожня, 7",
    phone: "+380 63 777 88 99",
    hours: "Пн–Пт 9:00–18:00",
    imageUrl:
      "https://imgs.search.brave.com/4KGi6zHvqT0PmHaV7l7EMYCu2uakbteQu4fxwm4MJnU/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93d3cu/Zmlyc3RzdG9wLmNv/LnVrL21lZGlhL2tl/Y2VvdDRlL2RyaXZl/dGVjaDEuanBnP21v/ZGU9bWF4JndpZHRo/PTQ5MiZoZWlnaHQ9/MjY0",
  },
  {
    id: 4,
    name: "CityAuto Center",
    city: "Харків",
    address: "вул. Сервісна, 10",
    phone: "+380 97 555 44 33",
    hours: "Пн–Сб 8:30–19:30",
    imageUrl:
      "https://imgs.search.brave.com/FzwGHV-CDMavmbuGcmzx2GzcJ3PMeCpfHmBgKXsgGw4/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9zdGF0/aWMud2hlcmUtZS5j/b20vVW5pdGVkX1N0/YXRlcy9DYWxpZm9y/bmlhL1lvbG9fQ291/bnR5L0NpdHktQXV0/by1DZW50ZXJfNzI1/YTBjZDM5OTM5M2Fj/MWY4Y2YxMDc3NzQ4/MDk3ZTguanBn",
  },
  {
    id: 5,
    name: "Moto&Auto Garage",
    city: "Одеса",
    address: "вул. Балківська, 200",
    phone: "+380 93 101 20 30",
    hours: "Пн–Сб 9:00–18:00",
    imageUrl:
      "https://imgs.search.brave.com/m2TuxWWDZ87648Q0DKQxZdjEcuIZ-IQXI1Yi_8Tvu0I/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9pbWcu/ZnJlZXBpay5jb20v/cHJlbWl1bS1waG90/by9hdXRvLXJlcGFp/ci1tYWludGVuYW5j/ZS1nYXJhZ2UtcmVu/ZGVyLTNkXzEwMjIx/LTE2MDcwLmpwZz9z/ZW10PWFpc19oeWJy/aWQmdz03NDAmcT04/MA",
  },
  {
    id: 6,
    name: "Nordic Auto",
    city: "Львів",
    address: "вул. Городоцька, 320",
    phone: "+380 67 333 44 55",
    hours: "Пн–Пт 9:00–18:00",
    imageUrl:
      "https://imgs.search.brave.com/YYx-C_Ak1VvsFHC16FgA7DZhthrjZePjM39vJldD9tc/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9zMy1t/ZWRpYTAuZmwueWVs/cGNkbi5jb20vYnBo/b3RvL2gybzV5WWdQ/Ync0VFAyU2ZfaVND/ZWcvbC5qcGc",
  },
  {
    id: 7,
    name: "Premium Motors",
    city: "Київ",
    address: "вул. Дніпровська, 12",
    phone: "+380 66 999 88 77",
    hours: "Пн–Сб 10:00–19:00",
    imageUrl:
      "https://imgs.search.brave.com/V1I1DhOeQW7Z0NCE-QEJ1aM1PtmxC7jVmaW9OQPFDyE/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9zMy1t/ZWRpYTAuZmwueWVs/cGNkbi5jb20vYnBo/b3RvLzlHdUZKSTZm/VWRkWV9wcHk5bUNy/a2cvbC5qcGc",
  },
  {
    id: 8,
    name: "Express Service",
    city: "Дніпро",
    address: "вул. Центральна, 5",
    phone: "+380 68 555 00 11",
    hours: "Пн–Нд 8:00–21:00",
    imageUrl:
      "https://imgs.search.brave.com/yattvxhm9R6iHhpcr_-apC4uNckP5eo_mrgdHwoOqYE/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9zMy1t/ZWRpYTAuZmwueWVs/cGNkbi5jb20vYnBo/b3RvL2ltb3NJdlUy/YmptQ3pha2NGcU85/WGcvbHMuanBn",
  },
];

function ServiceCarousel() {
  const [startIndex, setStartIndex] = useState(0);
  const visibleCount = 4;

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % services.length);
  };

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + services.length) % services.length);
  };

  const visibleServices = [];
  for (let i = 0; i < visibleCount; i++) {
    const index = (startIndex + i) % services.length;
    visibleServices.push(services[index]);
  }

  return (
    <section className="card service-carousel">
      <div className="service-carousel-header">
        <div>
          <h2>Рекомендовані автомайстерні</h2>
          <p className="muted">
            Оберіть зручний сервіс для виконання робіт по вашому авто.
          </p>
        </div>
        <div className="service-carousel-controls">
          <button
            type="button"
            className="service-carousel-arrow"
            onClick={handlePrev}
          >
            ‹
          </button>
          <button
            type="button"
            className="service-carousel-arrow"
            onClick={handleNext}
          >
            ›
          </button>
        </div>
      </div>

      <div className="service-carousel-track">
        {visibleServices.map((service) => (
          <div key={service.id} className="service-card">
            <div className="service-image-wrapper">
              {service.imageUrl ? (
                <img
                  src={service.imageUrl}
                  alt={service.name}
                  className="service-image"
                />
              ) : (
                <div className="service-image-placeholder">Автосервіс</div>
              )}
            </div>
            <div className="service-card-body">
              <p className="service-card-city">{service.city}</p>
              <h3 className="service-card-title">{service.name}</h3>
              <p className="service-card-meta">{service.address}</p>
              <p className="service-card-meta">Години: {service.hours}</p>
              <p className="service-card-meta">Телефон: {service.phone}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default ServiceCarousel;
