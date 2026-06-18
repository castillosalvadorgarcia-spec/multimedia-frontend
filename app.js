// REEMPLAZA ESTA URL POR LA NUEVA URL QUE TE DÉ RENDER PARA ESTE PROYECTO MULTIMEDIA
const API_URL = "https://tu-nuevo-proyecto-multimedia.onrender.com/api/multimedia";

// READ: Obtener los elementos multimedia y dibujarlos como tarjetas responsivas
async function obtenerGaleria() {
  try {
    const res = await fetch(API_URL);
    const elementos = await res.json();
    
    const galeria = document.getElementById("galeria");
    galeria.innerHTML = ""; 
    
    elementos.forEach(item => {
      // Mapear cada tag en un distintivo visual estilizado
      const listaTags = item.tags.map(t => `
        <span class="bg-blue-100 text-blue-800 text-xs px-2.5 py-0.5 rounded-full font-semibold tag-item">#${t.trim()}</span>
      `).join(" ");

      galeria.innerHTML += `
        <div class="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 flex flex-col justify-between card-multimedia">
          <div>
            <img src="${item.imagenUrl}" alt="${item.titulo}" class="w-full h-44 object-cover">
            <div class="p-4 space-y-2">
              <h4 class="text-lg font-bold text-gray-800 element-title">${item.titulo}</h4>
              <p class="text-gray-600 text-xs line-clamp-2">${item.descripcion || 'Sin descripción disponible.'}</p>
              
              <audio controls src="${item.audioUrl}" class="w-full pt-2 text-xs"></audio>
            </div>
          </div>
          
          <div class="p-4 bg-gray-50 border-t border-gray-100 space-y-3">
            <div class="flex flex-wrap gap-1.5">
              ${listaTags}
            </div>
            <button onclick="eliminarElemento('${item._id}')" class="w-full bg-red-50 hover:bg-red-100 text-red-600 font-bold py-1.5 px-4 rounded-lg text-xs transition border border-red-200">
              🗑️ Eliminar Elemento
            </button>
          </div>
        </div>
      `;
    });
  } catch (err) {
    console.error("Error al cargar la galería:", err);
  }
}

// CREATE: Escuchar el formulario, convertir los tags a un array y mandar el JSON por POST
document.getElementById("formMultimedia").addEventListener("submit", async (e) => {
  e.preventDefault();

  const tagsTexto = document.getElementById("tags").value;
  // Convertimos la cadena de texto separada por comas en un array real de strings
  const tagsArray = tagsTexto ? tagsTexto.split(",").map(t => t.trim()).filter(t => t !== "") : [];

  const nuevoElemento = {
    titulo: document.getElementById("titulo").value,
    descripcion: document.getElementById("descripcion").value,
    imagenUrl: document.getElementById("imagenUrl").value,
    audioUrl: document.getElementById("audioUrl").value,
    tags: tagsArray
  };

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevoElemento)
    });

    if (res.ok) {
      document.getElementById("formMultimedia").reset();
      obtenerGaleria(); // Recarga los componentes en pantalla inmediatamente
    }
  } catch (err) {
    console.error("Error al publicar el elemento multimedia:", err);
  }
});

// DELETE: Eliminar un documento por su ID de MongoDB
async function eliminarElemento(id) {
  const confirmar = confirm("¿Estás seguro de que deseas eliminar de forma permanente este elemento de la base de datos NoSQL?");
  if (!confirmar) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE"
    });

    if (res.ok) {
      obtenerGaleria();
    }
  } catch (err) {
    console.error("Error al eliminar el archivo multimedia:", err);
  }
}

// BUSCADOR INTELIGENTE: Filtra dinámicamente tanto por título como por etiquetas (#)
function filtrarGaleria() {
  const textoBusqueda = document.getElementById("buscador").value.toLowerCase();
  const tarjetas = document.querySelectorAll(".card-multimedia");

  tarjetas.forEach(card => {
    const titulo = card.querySelector(".element-title").innerText.toLowerCase();
    
    // Unimos todas las etiquetas de la tarjeta en un solo string de texto para buscarlas fácilmente
    const etiquetas = Array.from(card.querySelectorAll(".tag-item"))
                           .map(tag => tag.innerText.toLowerCase())
                           .join(" ");

    if (titulo.includes(textoBusqueda) || etiquetas.includes(textoBusqueda)) {
      card.style.display = "flex";
    } else {
      card.style.display = "none";
    }
  });
}

// Inicialización automática
obtenerGaleria();