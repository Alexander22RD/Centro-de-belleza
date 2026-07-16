/**
 * Salon beauty y Spa- Interactive Logic & Application State
 * Handles: Scroll effects, responsive menu, service filtering, 
 * appointment scheduling (with dynamic slots), and persistent customer reviews.
 */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================================================
    // 1. Cabecera Pegajosa (Sticky Header) & Enlaces Activos al hacer Scroll
    // ==========================================================================
    const header = document.getElementById('header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    const handleScroll = () => {
        // Efecto encogimiento de la barra de navegación
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Resaltado de enlaces según la sección visible
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120; // Offset para compensar el header
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', handleScroll);


    // ==========================================================================
    // 2. Menú Hamburguesa para Dispositivos Móviles
    // ==========================================================================
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('open');
            navMenu.classList.toggle('open');
        });

        // Cerrar menú al hacer clic en un enlace de navegación
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('open');
                navMenu.classList.remove('open');
            });
        });
    }


    // ==========================================================================
    // 3. Filtrado de Tarjetas de Servicios
    // ==========================================================================
    const tabButtons = document.querySelectorAll('.tab-btn');
    const serviceCards = document.querySelectorAll('.service-card');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Activar botón seleccionado
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Filtrar tarjetas
            const category = button.getAttribute('data-category');

            serviceCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                if (category === 'todos' || cardCategory === category) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });


    // ==========================================================================
    // 4. Enlace Rápido de Reserva desde Servicios
    // ==========================================================================
    const bookButtons = document.querySelectorAll('.btn-book');
    const serviceSelect = document.getElementById('serviceSelect');

    bookButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const serviceName = btn.getAttribute('data-service');
            if (serviceSelect && serviceName) {
                serviceSelect.value = serviceName;
            }
        });
    });


    // ==========================================================================
    // 5. Selección de Especialistas en Reserva
    // ==========================================================================
    const specialistItems = document.querySelectorAll('.specialist-item');
    const selectedSpecialistInput = document.getElementById('selectedSpecialist');

    specialistItems.forEach(item => {
        item.addEventListener('click', () => {
            specialistItems.forEach(i => i.classList.remove('selected'));
            item.classList.add('selected');

            const specialistName = item.getAttribute('data-specialist');
            if (selectedSpecialistInput && specialistName) {
                selectedSpecialistInput.value = specialistName;
            }
        });
    });


    // ==========================================================================
    // 6. Selector de Fecha y Bloques de Horarios Dinámicos
    // ==========================================================================
    const bookingDateInput = document.getElementById('bookingDate');
    const timeSlotsContainer = document.getElementById('timeSlots');
    let selectedTimeSlot = '';

    if (bookingDateInput) {
        // Bloquear días pasados en el calendario
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        bookingDateInput.min = `${yyyy}-${mm}-${dd}`;

        // Al cambiar de fecha, generar las horas
        bookingDateInput.addEventListener('change', () => {
            generateTimeSlots();
        });
    }

    function generateTimeSlots() {
        if (!timeSlotsContainer) return;

        timeSlotsContainer.innerHTML = '';
        selectedTimeSlot = ''; // Resetear hora seleccionada

        const slots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

        // Simular que algunos bloques ya están ocupados de forma aleatoria (1 a 3 ocupados)
        const occupiedCount = Math.floor(Math.random() * 3) + 1;
        const occupiedIndices = new Set();
        while (occupiedIndices.size < occupiedCount) {
            occupiedIndices.add(Math.floor(Math.random() * slots.length));
        }

        slots.forEach((slot, index) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'time-slot-btn';
            btn.textContent = slot;

            if (occupiedIndices.has(index)) {
                btn.disabled = true;
                btn.style.opacity = '0.35';
                btn.style.cursor = 'not-allowed';
                btn.title = 'No disponible';
            } else {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('.time-slot-btn').forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                    selectedTimeSlot = slot;
                });
            }

            timeSlotsContainer.appendChild(btn);
        });
    }


    // ==========================================================================
    // 7. Gestión del Formulario de Reserva e Historial local
    // ==========================================================================
    const appointmentForm = document.getElementById('appointmentForm');
    const successModal = document.getElementById('successModal');
    const closeModalBtn = document.getElementById('closeModalBtn');

    // Elementos del Resumen del Modal
    const summaryService = document.getElementById('summaryService');
    const summarySpecialist = document.getElementById('summarySpecialist');
    const summaryDateTime = document.getElementById('summaryDateTime');
    const summaryClient = document.getElementById('summaryClient');

    if (appointmentForm) {
        appointmentForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Validar que se haya seleccionado una hora
            if (!selectedTimeSlot) {
                alert('Por favor, selecciona una hora disponible para tu cita.');
                return;
            }

            const formData = new FormData(appointmentForm);
            const appointment = {
                id: Date.now(),
                service: formData.get('service'),
                specialist: formData.get('specialist'),
                date: formData.get('date'),
                time: selectedTimeSlot,
                name: formData.get('name'),
                phone: formData.get('phone'),
                email: formData.get('email'),
                notes: formData.get('notes') || 'Ninguna'
            };

            // Guardar reserva en localStorage para persistencia
            const savedAppointments = JSON.parse(localStorage.getItem('aura_appointments') || '[]');
            savedAppointments.push(appointment);
            localStorage.setItem('aura_appointments', JSON.stringify(savedAppointments));

            // Rellenar resumen en el modal
            if (summaryService) summaryService.textContent = appointment.service;
            if (summarySpecialist) summarySpecialist.textContent = appointment.specialist;
            if (summaryDateTime) {
                // Formatear fecha para el usuario
                const dateObj = new Date(appointment.date + 'T00:00:00');
                const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
                const formattedDate = dateObj.toLocaleDateString('es-ES', options);
                summaryDateTime.textContent = `${formattedDate} a las ${appointment.time} hs`;
            }
            if (summaryClient) summaryClient.textContent = `${appointment.name} (${appointment.phone})`;

            // Mostrar Modal
            if (successModal) {
                successModal.classList.add('open');
            }

            // Resetear el formulario
            appointmentForm.reset();
            timeSlotsContainer.innerHTML = '<span class="placeholder-text">Selecciona una fecha primero</span>';
            selectedTimeSlot = '';
            // Resetear especialista al predeterminado (Elena)
            specialistItems.forEach(i => i.classList.remove('selected'));
            specialistItems[0].classList.add('selected');
            if (selectedSpecialistInput) selectedSpecialistInput.value = 'Elena Fuentes';
        });
    }

    if (closeModalBtn && successModal) {
        closeModalBtn.addEventListener('click', () => {
            successModal.classList.remove('open');
        });

        // Cerrar al hacer clic fuera del contenido del modal
        successModal.addEventListener('click', (e) => {
            if (e.target === successModal) {
                successModal.classList.remove('open');
            }
        });
    }


    // ==========================================================================
    // 8. Sistema de Reseñas Interactivo y Persistente en localStorage
    // ==========================================================================
    const reviewsFeed = document.getElementById('reviewsFeed');
    const reviewForm = document.getElementById('reviewForm');
    const starButtons = document.querySelectorAll('.star-selector-btn');
    const selectedRatingInput = document.getElementById('selectedRating');

    // Reseñas predefinidas en caso de que no existan en localStorage
    const defaultReviews = [
        {
            id: 1,
            name: "Valentina Rodríguez",
            rating: 5,
            comment: "¡Excelente experiencia en Aura! Me hice un Balayage con Elena Fuentes y superó mis expectativas. Captó de inmediato el tono de color que deseaba y el cuidado al cabello fue excepcional. Muy recomendado.",
            date: "12 de Junio, 2026"
        },
        {
            id: 2,
            name: "Sofía Matus",
            rating: 5,
            comment: "El servicio de manicura rusa con Sofía Valenzuela es impecable. El nivel de detalle y perfección en la nivelación no lo he visto en ningún otro salón. Además, la copa de espumante de cortesía hace toda la diferencia.",
            date: "15 de Junio, 2026"
        },
        {
            id: 3,
            name: "Camila Henríquez",
            rating: 4,
            comment: "Me realicé una Limpieza Facial Oxigenante con Valentina Silva. La atención es de lujo, las instalaciones son súper relajantes con música y aromas exquisitos. Quedé muy conforme con los productos premium orgánicos.",
            date: "19 de Junio, 2026"
        }
    ];

    // Cargar y mostrar reseñas
    function getReviews() {
        const localData = localStorage.getItem('aura_reviews');
        if (!localData) {
            localStorage.setItem('aura_reviews', JSON.stringify(defaultReviews));
            return defaultReviews;
        }
        return JSON.parse(localData);
    }

    function renderReviews() {
        if (!reviewsFeed) return;

        const reviews = getReviews();
        // Ordenar por ID descendente (últimas primero)
        reviews.sort((a, b) => b.id - a.id);

        reviewsFeed.innerHTML = '';

        reviews.forEach(review => {
            const card = document.createElement('div');
            card.className = 'review-card';

            // Generar estrellas amarillas según calificación
            let starsHtml = '';
            for (let i = 1; i <= 5; i++) {
                if (i <= review.rating) {
                    starsHtml += '<span class="star-fill" style="color: var(--clr-accent);">★</span>';
                } else {
                    starsHtml += '<span class="star-empty" style="color: var(--clr-border);">★</span>';
                }
            }

            card.innerHTML = `
                <div class="review-header">
                    <div class="reviewer-info">
                        <h4>${escapeHTML(review.name)}</h4>
                        <div class="stars-display">${starsHtml}</div>
                    </div>
                    <span class="review-date">${review.date}</span>
                </div>
                <p class="review-body">${escapeHTML(review.comment)}</p>
            `;
            reviewsFeed.appendChild(card);
        });
    }

    // Selector interactivo de estrellas
    starButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const rating = btn.getAttribute('data-rating');
            selectedRatingInput.value = rating;

            // Iluminar estrellas
            starButtons.forEach(b => {
                const bRating = b.getAttribute('data-rating');
                if (parseInt(bRating) <= parseInt(rating)) {
                    b.classList.add('active');
                } else {
                    b.classList.remove('active');
                }
            });
        });

        // Hover animado visual
        btn.addEventListener('mouseenter', () => {
            const rating = btn.getAttribute('data-rating');
            starButtons.forEach(b => {
                const bRating = b.getAttribute('data-rating');
                if (parseInt(bRating) <= parseInt(rating)) {
                    b.classList.add('hover-active');
                } else {
                    b.classList.remove('hover-active');
                }
            });
        });

        btn.addEventListener('mouseleave', () => {
            starButtons.forEach(b => b.classList.remove('hover-active'));
        });
    });

    // Guardado de nueva reseña
    if (reviewForm) {
        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('reviewerName').value.trim();
            const rating = parseInt(selectedRatingInput.value);
            const comment = document.getElementById('reviewComment').value.trim();

            if (!rating) {
                alert('Por favor, selecciona una calificación con las estrellas.');
                return;
            }

            // Formatear fecha del día actual
            const today = new Date();
            const options = { day: 'numeric', month: 'long', year: 'numeric' };
            const formattedDate = today.toLocaleDateString('es-ES', options);

            const newReview = {
                id: Date.now(),
                name,
                rating,
                comment,
                date: formattedDate
            };

            const reviews = getReviews();
            reviews.push(newReview);
            localStorage.setItem('aura_reviews', JSON.stringify(reviews));

            // Volver a renderizar
            renderReviews();

            // Limpiar formulario y estrellas
            reviewForm.reset();
            selectedRatingInput.value = '';
            starButtons.forEach(b => b.classList.remove('active'));

            // Desplazar suavemente al feed de reseñas
            reviewsFeed.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Utilidad simple para escapar HTML y prevenir XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g,
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // Inicializar renders al cargar la página
    renderReviews();
});
