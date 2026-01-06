import { useEffect, useState } from "react";
import Header from "./components/Header";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import ServiceCarousel from "./components/ServiceCarousel";
import { login, register } from "./api/auth";
import { addCar, getCars, getAllCars, deleteCar } from "./api/cars";
import {
  getMaintenance,
  addMaintenance,
  deleteMaintenance,
  updateMaintenance,
  getMaintenanceRequests,
} from "./api/maintenance";
import { getUserFromToken } from "./utils/jwt";

const loadUser = () => {
  try {
    const saved = localStorage.getItem("demo_user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

function App() {
  const [user, setUser] = useState(null);

  const [cars, setCars] = useState([]);

  // форма реєстрації
  const [registerForm, setRegisterForm] = useState({
    nickname: "",
    email: "",
    password: "",
    role: "user", // 'user' або 'mechanic'
  });
  // режим авторизації: 'register' або 'login'
  const [authMode, setAuthMode] = useState("register");

  // форма входу
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [loginError, setLoginError] = useState("");

  const handleAuthModeChange = (mode) => {
    setAuthMode(mode);
    setLoginError("");
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      await login(loginForm.email, loginForm.password);

      const userFromJwt = getUserFromToken();
      setUser(userFromJwt);

      // 👇 ОЦЕ МІСЦЕ
      if (userFromJwt.role === "mechanic") {
        const carsFromApi = await getAllCars();
        setCars(carsFromApi);
        try {
          const reqs = await getMaintenanceRequests();
          setMaintenanceRequests(
            reqs.map((r) => ({ ...r, car: r.car || r.Car || null }))
          );
        } catch (err) {
          console.error("Failed to load maintenance requests on login", err);
        }
      } else {
        const carsFromApi = await getCars();
        setCars(carsFromApi);
      }
    } catch {
      setLoginError("Невірний email або пароль");
    }
  };

  localStorage.getItem("token"); // має бути JWT

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // форма додавання авто
  const [carForm, setCarForm] = useState({
    brand: "",
    model: "",
    year: "",
    mileage: "",
    imageUrl: "",
    vin: "",
    licensePlate: "",
  });

  // технічний стан
  const [selectedCarId, setSelectedCarId] = useState(null); // яке авто зараз дивимось
  const isMechanic = user?.role === "mechanic";
  const isUser = user?.role === "user";

  const [newTask, setNewTask] = useState(""); // нова робота для вибраного авто
  const [newTaskPriority, setNewTaskPriority] = useState("medium"); // low / medium / high

  const [maintenanceRequests, setMaintenanceRequests] = useState([]);

  const selectedCar = cars.find((car) => car.id === selectedCarId) || null;
  const [mechanicSearch, setMechanicSearch] = useState("");
  const [userCarSearch, setUserCarSearch] = useState("");

  const [mechanicTab, setMechanicTab] = useState("cars"); // 'cars' або 'repairs'

  const repairRequests = maintenanceRequests.map((r) => ({
    car: r.car,
    task: {
      id: r.id,
      text: r.title,
      priority: r.priority,
      requested: r.requested,
      completed: r.completed,
    },
  }));

  const refreshMaintenanceRequests = async () => {
    try {
      const tokenUser = getUserFromToken();
      if (!tokenUser || tokenUser.role !== "mechanic") return;
      const reqs = await getMaintenanceRequests();
      // normalize shape: backend returns Car as `Car`
      setMaintenanceRequests(
        reqs.map((r) => ({
          ...r,
          car: r.car || r.Car || null,
        }))
      );
    } catch (err) {
      console.error("Failed to load maintenance requests", err);
    }
  };

  const handleNavigateToCars = () => {
    const el = document.getElementById("cars-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };
  const handleRequestRepair = (taskId) => {
    if (!selectedCarId) return;

    (async () => {
      try {
        await updateMaintenance(taskId, { requested: true });
        const records = await getMaintenance(selectedCarId);

        setCars((prev) =>
          prev.map((c) =>
            c.id === selectedCarId
              ? {
                  ...c,
                  tasks: records.map((r) => ({
                    id: r.id,
                    text: r.title,
                    priority: r.priority,
                    completed: r.completed || false,
                    requested: r.requested || false,
                  })),
                }
              : c
          )
        );
        await refreshMaintenanceRequests();
      } catch (err) {
        console.error("Request repair failed", err);
      }
    })();
  };

  const handleCancelRepair = (taskId) => {
    if (!selectedCarId) return;

    (async () => {
      try {
        await updateMaintenance(taskId, { requested: false });
        const records = await getMaintenance(selectedCarId);

        setCars((prev) =>
          prev.map((c) =>
            c.id === selectedCarId
              ? {
                  ...c,
                  tasks: records.map((r) => ({
                    id: r.id,
                    text: r.title,
                    priority: r.priority,
                    completed: r.completed || false,
                    requested: r.requested || false,
                  })),
                }
              : c
          )
        );
        await refreshMaintenanceRequests();
      } catch (err) {
        console.error("Cancel request failed", err);
      }
    })();
  };

  // механік обробляє запит: ставимо виконано + прибираємо прапорець "requested"
  const handleResolveRepair = (carId, taskId) => {
    (async () => {
      try {
        await updateMaintenance(taskId, { requested: false, completed: true });
        const records = await getMaintenance(carId);

        setCars((prev) =>
          prev.map((c) =>
            c.id === carId
              ? {
                  ...c,
                  tasks: records.map((r) => ({
                    id: r.id,
                    text: r.title,
                    priority: r.priority,
                    completed: r.completed || false,
                    requested: r.requested || false,
                  })),
                }
              : c
          )
        );
        await refreshMaintenanceRequests();
      } catch (err) {
        console.error("Resolve repair failed", err);
      }
    })();
  };

  const handleNavigateToServices = () => {
    const el = document.getElementById("services-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleMechanicSearchChange = (e) => {
    setMechanicSearch(e.target.value);
  };
  const handleUserCarSearchChange = (e) => {
    setUserCarSearch(e.target.value);
  };

  const handleOpenTechStatus = async (carId) => {
    setSelectedCarId(carId);

    const records = await getMaintenance(carId);

    setCars((prev) =>
      prev.map((c) =>
        c.id === carId
          ? {
              ...c,
              tasks: records.map((r) => ({
                id: r.id,
                text: r.title,
                priority: r.priority,
                completed: r.completed || false,
                requested: r.requested || false,
              })),
            }
          : c
      )
    );

    document
      .getElementById("tech-status-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim() || !selectedCarId) return;
    try {
      await addMaintenance(selectedCarId, {
        date: new Date().toISOString(),
        title: newTask,
        priority: newTaskPriority,
      });

      const records = await getMaintenance(selectedCarId);

      setCars((prev) =>
        prev.map((c) =>
          c.id === selectedCarId
            ? {
                ...c,
                tasks: records.map((r) => ({
                  id: r.id,
                  text: r.title,
                  priority: r.priority,
                  completed: r.completed || false,
                  requested: r.requested || false,
                })),
              }
            : c
        )
      );

      setNewTask("");
      await refreshMaintenanceRequests();
    } catch (err) {
      console.error("Add task failed", err);
      alert("Не вдалося додати роботу. Перевірте консоль для деталей.");
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!selectedCarId) return;

    try {
      await deleteMaintenance(taskId);
      const records = await getMaintenance(selectedCarId);

      setCars((prev) =>
        prev.map((c) =>
          c.id === selectedCarId
            ? {
                ...c,
                tasks: records.map((r) => ({
                  id: r.id,
                  text: r.title,
                  priority: r.priority,
                  completed: r.completed || false,
                  requested: r.requested || false,
                })),
              }
            : c
        )
      );
      await refreshMaintenanceRequests();
    } catch (err) {
      console.error("Delete task failed", err);
    }
  };

  const handleToggleTaskCompleted = (taskId) => {
    if (!selectedCarId) return;

    (async () => {
      try {
        const task = (selectedCar.tasks || []).find((t) => t.id === taskId);
        const newVal = !task?.completed;
        await updateMaintenance(taskId, { completed: newVal });
        const records = await getMaintenance(selectedCarId);

        setCars((prev) =>
          prev.map((c) =>
            c.id === selectedCarId
              ? {
                  ...c,
                  tasks: records.map((r) => ({
                    id: r.id,
                    text: r.title,
                    priority: r.priority,
                    completed: r.completed || false,
                    requested: r.requested || false,
                  })),
                }
              : c
          )
        );
        await refreshMaintenanceRequests();
      } catch (err) {
        console.error("Toggle completed failed", err);
      }
    })();
  };

  const handleDownloadPdf = async () => {
    if (!selectedCar) return;
    const element = document.getElementById("tech-status-report");
    if (!element) return;

    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

    const fileName = `tech_report_${selectedCar.brand}_${selectedCar.model}.pdf`;
    pdf.save(fileName);
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case "low":
        return "priority-low";
      case "high":
        return "priority-high";
      case "medium":
      default:
        return "priority-medium";
    }
  };

  useEffect(() => {
    const init = async () => {
      const userFromJwt = getUserFromToken();
      if (!userFromJwt) return;

      setUser(userFromJwt);

      try {
        if (userFromJwt.role === "mechanic") {
          const carsFromApi = await getAllCars();
          setCars(carsFromApi);
          await refreshMaintenanceRequests();
          await refreshMaintenanceRequests();
        } else {
          const carsFromApi = await getCars();
          setCars(carsFromApi);
        }
      } catch (err) {
        console.error("Failed to load cars on init", err);
      }
    };

    init();
  }, []);

  const handleRegister = (e) => {
    e.preventDefault();

    const trimmedNickname = registerForm.nickname.trim();
    const trimmedEmail = registerForm.email.trim();
    const trimmedPassword = registerForm.password.trim();

    if (!trimmedNickname || !trimmedEmail || !trimmedPassword) {
      return;
    }
    (async () => {
      try {
        await register({
          nickname: trimmedNickname,
          email: trimmedEmail,
          password: trimmedPassword,
          role: registerForm.role,
        });

        // після реєстрації автоматично входить
        await login(trimmedEmail, trimmedPassword);
        const userFromJwt = getUserFromToken();
        setUser(userFromJwt);

        if (userFromJwt?.role === "mechanic") {
          const carsFromApi = await getAllCars();
          setCars(carsFromApi);
        } else {
          const carsFromApi = await getCars();
          setCars(carsFromApi);
        }

        setRegisterForm({
          nickname: "",
          email: "",
          password: "",
          role: "user",
        });
      } catch (err) {
        console.error("Register failed", err);
      }
    })();
  };

  const handleLogout = () => {
    setUser(null);
    setCars([]);
    localStorage.removeItem("demo_user");
    localStorage.removeItem("demo_cars");
  };

  const handleCarChange = (e) => {
    const { name, value } = e.target;
    setCarForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddCar = async (e) => {
    e.preventDefault();

    if (!carForm.brand.trim() || !carForm.model.trim()) return;

    await addCar({
      brand: carForm.brand,
      model: carForm.model,
      year: Number(carForm.year),
      mileage: Number(carForm.mileage),
      vin: carForm.vin,
      licensePlate: carForm.licensePlate,
      imageUrl: carForm.imageUrl,
    });

    const carsFromApi = await getCars();
    setCars(carsFromApi);

    setCarForm({
      brand: "",
      model: "",
      year: "",
      mileage: "",
      imageUrl: "",
      vin: "",
      licensePlate: "",
    });
  };

  const handleRemoveCar = (id) => {
    (async () => {
      try {
        await deleteCar(id);
        setCars((prev) => prev.filter((c) => c.id !== id));
        if (selectedCarId === id) {
          setSelectedCarId(null);
          setNewTask("");
        }
      } catch (err) {
        console.error("Failed to delete car", err);
      }
    })();
  };

  return (
    <div className="app">
      <Header
        user={user}
        onLogout={handleLogout}
        navigateToCars={handleNavigateToCars}
        navigateToServices={handleNavigateToServices}
      />

      <main className="app-main">
        {!user ? (
          <section className="card">
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab ${
                  authMode === "login" ? "auth-tab-active" : ""
                }`}
                onClick={() => handleAuthModeChange("login")}
              >
                Вхід
              </button>
              <button
                type="button"
                className={`auth-tab ${
                  authMode === "register" ? "auth-tab-active" : ""
                }`}
                onClick={() => handleAuthModeChange("register")}
              >
                Реєстрація
              </button>
            </div>

            {authMode === "register" ? (
              <>
                <h2>Реєстрація</h2>
                <p className="muted">
                  Створіть новий акаунт. Дані зберігаються тільки в браузері
                  (localStorage) для демонстрації.
                </p>

                <form onSubmit={handleRegister} className="form">
                  <label>
                    Нікнейм
                    <input
                      type="text"
                      name="nickname"
                      value={registerForm.nickname}
                      onChange={handleRegisterChange}
                      placeholder="Наприклад, AutoMaster"
                      required
                    />
                  </label>

                  <label>
                    Email
                    <input
                      type="email"
                      name="email"
                      value={registerForm.email}
                      onChange={handleRegisterChange}
                      placeholder="you@example.com"
                      required
                    />
                  </label>

                  <label>
                    Пароль
                    <input
                      type="password"
                      name="password"
                      value={registerForm.password}
                      onChange={handleRegisterChange}
                      placeholder="Мінімум 4 символи"
                      required
                    />
                  </label>

                  <fieldset className="role-fieldset">
                    <legend>Тип акаунта</legend>
                    <div className="role-options">
                      <label>
                        <input
                          type="radio"
                          name="role"
                          value="user"
                          checked={registerForm.role === "user"}
                          onChange={handleRegisterChange}
                        />
                        Користувач
                      </label>
                      <label>
                        <input
                          type="radio"
                          name="role"
                          value="mechanic"
                          checked={registerForm.role === "mechanic"}
                          onChange={handleRegisterChange}
                        />
                        Механік
                      </label>
                    </div>
                  </fieldset>

                  <button type="submit" className="btn btn-primary">
                    Зареєструватися
                  </button>
                </form>
              </>
            ) : (
              <>
                <h2>Вхід</h2>
                <p className="muted">
                  Увійдіть у вже існуючий акаунт (створений через реєстрацію на
                  цьому пристрої).
                </p>

                <form onSubmit={handleLogin} className="form">
                  <label>
                    Email
                    <input
                      type="email"
                      name="email"
                      value={loginForm.email}
                      onChange={handleLoginChange}
                      placeholder="you@example.com"
                      required
                    />
                  </label>

                  <label>
                    Пароль
                    <input
                      type="password"
                      name="password"
                      value={loginForm.password}
                      onChange={handleLoginChange}
                      placeholder="Ваш пароль"
                      required
                    />
                  </label>

                  {loginError && <p className="auth-error">{loginError}</p>}

                  <button type="submit" className="btn btn-primary">
                    Увійти
                  </button>
                </form>
              </>
            )}
          </section>
        ) : (
          <>
            {/* Інтерфейс для звичайного користувача */}
            {isUser && (
              <>
                <section className="card">
                  <h2>Додати автомобіль</h2>
                  <form onSubmit={handleAddCar} className="form grid-2">
                    <label>
                      Бренд
                      <input
                        name="brand"
                        value={carForm.brand}
                        onChange={handleCarChange}
                        placeholder="Toyota"
                        required
                      />
                    </label>
                    <label>
                      Модель
                      <input
                        name="model"
                        value={carForm.model}
                        onChange={handleCarChange}
                        placeholder="Corolla"
                        required
                      />
                    </label>
                    <label>
                      Рік випуску
                      <input
                        name="year"
                        value={carForm.year}
                        onChange={handleCarChange}
                        placeholder="2015"
                      />
                    </label>
                    <label>
                      Пробіг, км
                      <input
                        name="mileage"
                        value={carForm.mileage}
                        onChange={handleCarChange}
                        placeholder="120000"
                      />
                    </label>
                    <label>
                      VIN
                      <input
                        name="vin"
                        value={carForm.vin}
                        onChange={handleCarChange}
                        placeholder="Наприклад, JTDBR32E720123456"
                      />
                    </label>
                    <label>
                      Номерний знак
                      <input
                        name="licensePlate"
                        value={carForm.licensePlate}
                        onChange={handleCarChange}
                        placeholder="AA1234BB"
                      />
                    </label>
                    <label>
                      Фото (URL)
                      <input
                        name="imageUrl"
                        value={carForm.imageUrl}
                        onChange={handleCarChange}
                        placeholder="https://... посилання на фото авто"
                      />
                    </label>

                    <div className="full-width">
                      <button type="submit" className="btn btn-primary">
                        Додати авто
                      </button>
                    </div>
                  </form>
                </section>

                <section className="card" id="cars-section">
                  <h2>Мої автомобілі</h2>

                  {cars.length === 0 ? (
                    <p className="muted">
                      Авто ще не додано. Заповніть форму вище, щоб додати перше
                      авто.
                    </p>
                  ) : (
                    <>
                      {/* Пошук по авто для користувача */}
                      <div className="form">
                        <label>
                          Пошук авто
                          <input
                            type="text"
                            value={userCarSearch}
                            onChange={handleUserCarSearchChange}
                            placeholder="Введіть бренд, модель, VIN або номер"
                          />
                        </label>
                      </div>

                      {cars.filter((car) => {
                        if (!userCarSearch.trim()) return true;
                        const q = userCarSearch.trim().toLowerCase();
                        const name = `${car.brand} ${car.model}`.toLowerCase();
                        const vin = (car.vin || "").toLowerCase();
                        const plate = (car.licensePlate || "").toLowerCase();
                        return (
                          name.includes(q) ||
                          vin.includes(q) ||
                          plate.includes(q)
                        );
                      }).length === 0 ? (
                        <p className="muted">
                          За вашим запитом авто не знайдено.
                        </p>
                      ) : (
                        <div className="cars-list">
                          {cars
                            .filter((car) => {
                              if (!userCarSearch.trim()) return true;
                              const q = userCarSearch.trim().toLowerCase();
                              const name =
                                `${car.brand} ${car.model}`.toLowerCase();
                              const vin = (car.vin || "").toLowerCase();
                              const plate = (
                                car.licensePlate || ""
                              ).toLowerCase();
                              return (
                                name.includes(q) ||
                                vin.includes(q) ||
                                plate.includes(q)
                              );
                            })
                            .map((car) => (
                              <div
                                key={car.id}
                                className={`car-card ${
                                  selectedCarId === car.id
                                    ? "car-card-selected"
                                    : ""
                                }`}
                              >
                                <div className="car-image-wrapper">
                                  {car.imageUrl ? (
                                    <img
                                      src={car.imageUrl}
                                      alt={`${car.brand} ${car.model}`}
                                      className="car-image"
                                    />
                                  ) : (
                                    <div className="car-image-placeholder">
                                      Фото авто
                                    </div>
                                  )}
                                </div>

                                <div className="car-card-body">
                                  <p className="car-card-subtitle">
                                    Автомобіль
                                  </p>
                                  <h3 className="car-card-title">
                                    {car.brand} {car.model}
                                  </h3>
                                  <p className="car-card-meta">
                                    Рік: {car.year || "—"} • Пробіг:{" "}
                                    {car.mileage || "—"} км
                                  </p>
                                  <p className="car-card-meta">
                                    VIN: {car.vin || "—"}
                                  </p>
                                  <p className="car-card-meta">
                                    Номер: {car.licensePlate || "—"}
                                  </p>
                                </div>

                                <div className="car-card-footer">
                                  <button
                                    className="btn btn-nav"
                                    onClick={() => handleOpenTechStatus(car.id)}
                                  >
                                    Тех стан
                                  </button>
                                  <button
                                    className="btn btn-danger"
                                    onClick={() => handleRemoveCar(car.id)}
                                  >
                                    Видалити
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </>
                  )}
                </section>
              </>
            )}

            {/* Інтерфейс для механіка */}
            {isMechanic && (
              <section className="card">
                <h2>Панель механіка</h2>

                <div className="auth-tabs mechanic-tabs">
                  <button
                    type="button"
                    className={`auth-tab ${
                      mechanicTab === "cars" ? "auth-tab-active" : ""
                    }`}
                    onClick={() => setMechanicTab("cars")}
                  >
                    Авто
                  </button>
                  <button
                    type="button"
                    className={`auth-tab ${
                      mechanicTab === "repairs" ? "auth-tab-active" : ""
                    }`}
                    onClick={() => setMechanicTab("repairs")}
                  >
                    Ремонти
                  </button>
                </div>

                {cars.length === 0 ? (
                  <p className="muted">
                    Поки що немає жодного зареєстрованого авто. Користувачі
                    мають спочатку додати машини.
                  </p>
                ) : mechanicTab === "cars" ? (
                  <>
                    <div className="form">
                      <label>
                        Пошук авто
                        <input
                          type="text"
                          value={mechanicSearch}
                          onChange={handleMechanicSearchChange}
                          placeholder="Введіть бренд, модель або VIN"
                        />
                      </label>
                    </div>

                    <div
                      className={`cars-list ${
                        cars.filter((car) => {
                          if (!mechanicSearch.trim()) return true;
                          const q = mechanicSearch.trim().toLowerCase();
                          const name =
                            `${car.brand} ${car.model}`.toLowerCase();
                          const vin = (car.vin || "").toLowerCase();
                          return name.includes(q) || vin.includes(q);
                        }).length <= 4
                          ? "single-row"
                          : "multi-row"
                      }`}
                    >
                      {cars
                        .filter((car) => {
                          if (!mechanicSearch.trim()) return true;
                          const q = mechanicSearch.trim().toLowerCase();
                          const name =
                            `${car.brand} ${car.model}`.toLowerCase();
                          const vin = (car.vin || "").toLowerCase();
                          return name.includes(q) || vin.includes(q);
                        })
                        .map((car) => (
                          <div
                            key={car.id}
                            className={`car-card ${
                              selectedCarId === car.id
                                ? "car-card-selected"
                                : ""
                            }`}
                          >
                            <div className="car-image-wrapper">
                              {car.imageUrl ? (
                                <img
                                  src={car.imageUrl}
                                  alt={`${car.brand} ${car.model}`}
                                  className="car-image"
                                />
                              ) : (
                                <div className="car-image-placeholder">
                                  Фото авто
                                </div>
                              )}
                            </div>

                            <div className="car-card-body">
                              <p className="car-card-subtitle">Автомобіль</p>
                              <h3 className="car-card-title">
                                {car.brand} {car.model}
                              </h3>
                              <p className="car-card-meta">
                                Рік: {car.year || "—"} • Пробіг:{" "}
                                {car.mileage || "—"} км
                              </p>
                              <p className="car-card-meta">
                                VIN: {car.vin || "—"}
                              </p>
                              <p className="car-card-meta">
                                Номер: {car.licensePlate || "—"}
                              </p>
                            </div>

                            <div className="car-card-footer">
                              <button
                                type="button"
                                className="btn btn-nav"
                                onClick={() => handleOpenTechStatus(car.id)}
                              >
                                Обрати
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>

                    {selectedCar && (
                      <p className="muted">
                        Обране авто: {selectedCar.brand} {selectedCar.model},{" "}
                        VIN: {selectedCar.vin || "—"}, пробіг{" "}
                        {selectedCar.mileage || "—"} км. Усі роботи
                        додаються/змінюються в блоці <strong>«Тех стан»</strong>{" "}
                        нижче.
                      </p>
                    )}
                  </>
                ) : (
                  // вкладка "Ремонти"
                  <div className="repairs-section">
                    {repairRequests.length === 0 ? (
                      <p className="muted">
                        Поки що немає активних запитів на ремонт.
                      </p>
                    ) : (
                      <ul className="repairs-list">
                        {repairRequests.map(({ car, task }) => (
                          <li key={task.id} className="repair-item">
                            <div className="repair-main">
                              <strong>
                                {car.brand} {car.model}
                              </strong>
                              <span className="repair-meta">
                                Номер: {car.licensePlate || "—"} • VIN:{" "}
                                {car.vin || "—"}
                              </span>
                              <span className="repair-meta">
                                Робота: {task.text}
                              </span>
                              <span className="repair-meta">
                                Пріоритет:{" "}
                                {task.priority === "high"
                                  ? "Високий"
                                  : task.priority === "low"
                                  ? "Низький"
                                  : "Середній"}
                              </span>
                            </div>

                            <div className="repair-actions">
                              <button
                                type="button"
                                className="btn btn-outline btn-xs"
                                onClick={() =>
                                  handleResolveRepair(car.id, task.id)
                                }
                              >
                                Позначити виконаним
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </section>
            )}
          </>
        )}

        {user && selectedCar && (
          <>
            <section className="card" id="tech-status-section">
              <div className="tech-header">
                <h2>
                  Технічний стан: {selectedCar.brand} {selectedCar.model}
                </h2>

                <div className="tech-header-side">
                  {/* Червоний хрестик */}
                  <button
                    type="button"
                    className="close-x"
                    onClick={() => setSelectedCarId(null)}
                  >
                    ✖
                  </button>

                  {/* PDF */}
                  <button
                    type="button"
                    className="btn btn-outline pdf-btn"
                    onClick={handleDownloadPdf}
                  >
                    Завантажити PDF
                  </button>
                </div>
              </div>

              {!selectedCar.tasks || selectedCar.tasks.length === 0 ? (
                <p className="muted">
                  Поки що немає запланованих робіт для цього авто.
                </p>
              ) : (
                <ul className="tasks-list">
                  {selectedCar.tasks.map((task) => (
                    <li
                      key={task.id}
                      className={`task-item ${getPriorityClass(task.priority)}`}
                    >
                      {isUser ? (
                        <>
                          {/* РЕЖИМ КОРИСТУВАЧА – може ставити галочки і відправляти запити */}
                          <label className="task-row">
                            <input
                              type="checkbox"
                              checked={!!task.completed}
                              onChange={() =>
                                handleToggleTaskCompleted(task.id)
                              }
                            />
                            <span
                              className={`task-text ${
                                task.completed ? "task-completed" : ""
                              }`}
                            >
                              {task.text}
                            </span>
                          </label>

                          <div className="task-actions">
                            {task.requested && !task.completed && (
                              <span className="task-chip">
                                Запит на ремонт надіслано
                              </span>
                            )}

                            {!task.requested && !task.completed && (
                              <button
                                type="button"
                                className="btn btn-outline btn-xs"
                                onClick={() => handleRequestRepair(task.id)}
                              >
                                Запросити ремонт
                              </button>
                            )}
                            {!task.completed && (
                              <button
                                type="button"
                                className="btn btn-danger btn-xs"
                                onClick={() => handleDeleteTask(task.id)}
                              >
                                Видалити
                              </button>
                            )}

                            {task.requested && !task.completed && (
                              <button
                                type="button"
                                className="btn btn-outline btn-xs"
                                onClick={() => handleCancelRepair(task.id)}
                              >
                                Скасувати
                              </button>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          {/* РЕЖИМ МЕХАНІКА – тільки перегляд, без дій */}
                          <div className="task-row">
                            <span
                              className={`task-text ${
                                task.completed ? "task-completed" : ""
                              }`}
                            >
                              {task.text}
                            </span>
                          </div>

                          <div className="task-actions">
                            <span className="task-status-label">
                              Статус:{" "}
                              {task.completed ? "Виконано" : "Не виконано"}
                            </span>

                            {task.requested && !task.completed && (
                              <span className="task-chip">
                                Запит на ремонт активний
                              </span>
                            )}
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              <form onSubmit={handleAddTask} className="form inline-form">
                <label className="full-width">
                  Нова робота
                  <input
                    type="text"
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    placeholder="Наприклад, заміна масла, перевірка гальм..."
                  />
                </label>

                <label>
                  Пріоритет
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value)}
                  >
                    <option value="low">Низький (зелений)</option>
                    <option value="medium">Середній (оранжевий)</option>
                    <option value="high">Високий (червоний)</option>
                  </select>
                </label>

                <button type="submit" className="btn btn-primary">
                  Додати у список
                </button>
              </form>
            </section>

            {/* Окремий блок для PDF-звіту */}
            <div id="tech-status-report" className="report-wrapper">
              <h1 className="report-title">
                Звіт по авто: {selectedCar.brand} {selectedCar.model}
              </h1>
              <p className="report-subtitle">
                Рік: {selectedCar.year || "—"} — Пробіг:{" "}
                {selectedCar.mileage || "—"} км
                <br />
                VIN: {selectedCar.vin || "—"}
                <br />
                Номерний знак: {selectedCar.licensePlate || "—"}
              </p>

              <h2 className="report-section-title">Перелік робіт</h2>

              {!selectedCar.tasks || selectedCar.tasks.length === 0 ? (
                <p>Робіт не заплановано.</p>
              ) : (
                <ol className="report-tasks">
                  {selectedCar.tasks.map((task, index) => (
                    <li key={task.id} className="report-task-item">
                      <div>
                        <strong>
                          {index + 1}. {task.text}
                        </strong>
                      </div>
                      <div>
                        Пріоритет:{" "}
                        {task.priority === "high"
                          ? "Високий"
                          : task.priority === "low"
                          ? "Низький"
                          : "Середній"}
                        {" — "}
                        Статус: {task.completed ? "Виконано" : "Не виконано"}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </>
        )}

        <div id="services-section">
          <ServiceCarousel />
        </div>
      </main>

      <footer className="app-footer">
        <small>&copy; 2024 Car Tech Status. Всі права захищені.</small>
      </footer>
    </div>
  );
}

export default App;
