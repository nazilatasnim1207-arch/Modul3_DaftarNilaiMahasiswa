// State utama aplikasi (array of object)
let daftarMahasiswa = [];

let filterHurufAktif = "Semua";
let kataKunciCari = "";
let urutanId = 1;

// Referensi elemen DOM
const formMahasiswa = document.getElementById("formMahasiswa");
const inputNama = document.getElementById("nama");
const inputNim = document.getElementById("nim");
const inputTugas = document.getElementById("tugas");
const inputUts = document.getElementById("uts");
const inputUas = document.getElementById("uas");
const btnResetForm = document.getElementById("btnResetForm");
const pesanError = document.getElementById("pesanError");
const inputCari = document.getElementById("cariNama");
const wadahFilterHuruf = document.getElementById("filterHuruf");
const tbodyMahasiswa = document.getElementById("tbodyMahasiswa");

const statJumlah = document.getElementById("statJumlah");
const statRata = document.getElementById("statRata");
const statMax = document.getElementById("statMax");
const statMin = document.getElementById("statMin");
const statLulus = document.getElementById("statLulus");

// Menghitung nilai akhir: 30% tugas + 30% UTS + 40% UAS
function hitungAkhir(tugas, uts, uas) {
    const nilai = tugas * 0.3 + uts * 0.3 + uas * 0.4;
    return Number(nilai.toFixed(2));
}

// Menentukan nilai huruf dan status lulus dengan conditional
function tentukanHuruf(nilaiAkhir) {
    let huruf = "E";
    if (nilaiAkhir >= 85) {
        huruf = "A";
    } else if (nilaiAkhir >= 75) {
        huruf = "B";
    } else if (nilaiAkhir >= 65) {
        huruf = "C";
    } else if (nilaiAkhir >= 55) {
        huruf = "D";
    } else {
        huruf = "E";
    }

    let status = "Tidak Lulus";
    switch (huruf) {
        case "A":
        case "B":
        case "C":
            status = "Lulus";
            break;
        default:
            status = "Tidak Lulus";
            break;
    }

    return { huruf, status };
}

// Validasi input formulir (mengembalikan pesan error atau string kosong)
function validasiInput(nama, nim, tugas, uts, uas) {
    if (!nama || !nim) {
        return "Nama dan NIM tidak boleh kosong.";
    }

    const nilaiList = [
        { label: "Tugas", val: tugas },
        { label: "UTS", val: uts },
        { label: "UAS", val: uas },
    ];

    for (const item of nilaiList) {
        if (Number.isNaN(item.val) || item.val < 0 || item.val > 100) {
            return `Nilai ${item.label} harus berupa angka antara 0 sampai 100.`;
        }
    }

    return "";
}

function tampilkanError(pesan) {
    if (pesan) {
        pesanError.textContent = pesan;
        pesanError.classList.add("aktif");
    } else {
        pesanError.textContent = "";
        pesanError.classList.remove("aktif");
    }
}

// Menghitung statistik dari seluruh data menggunakan loop & reduce
function hitungStatistik(data) {
    const jumlah = data.length;
    if (jumlah === 0) {
        return { jumlah: 0, rata: 0, tertinggi: 0, terendah: 0, lulus: 0 };
    }

    const totalAkhir = data.reduce((akum, mhs) => {
        const akhir = hitungAkhir(mhs.tugas, mhs.uts, mhs.uas);
        return akum + akhir;
    }, 0);

    let tertinggi = hitungAkhir(data[0].tugas, data[0].uts, data[0].uas);
    let terendah = tertinggi;
    let lulus = 0;

    data.forEach((mhs) => {
        const akhir = hitungAkhir(mhs.tugas, mhs.uts, mhs.uas);
        const { status } = tentukanHuruf(akhir);
        if (akhir > tertinggi) tertinggi = akhir;
        if (akhir < terendah) terendah = akhir;
        if (status === "Lulus") lulus += 1;
    });

    return {
        jumlah,
        rata: Number((totalAkhir / jumlah).toFixed(2)),
        tertinggi: Number(tertinggi.toFixed(2)),
        terendah: Number(terendah.toFixed(2)),
        lulus,
    };
}

// Render tabel dan statistik sesuai filter & pencarian
function tampilkan() {
    const kata = kataKunciCari.trim().toLowerCase();

    const dataTersaring = daftarMahasiswa.filter((mhs) => {
        const akhir = hitungAkhir(mhs.tugas, mhs.uts, mhs.uas);
        const { huruf } = tentukanHuruf(akhir);
        const cocokHuruf = filterHurufAktif === "Semua" || huruf === filterHurufAktif;
        const cocokNama = mhs.nama.toLowerCase().includes(kata);
        return cocokHuruf && cocokNama;
    });

    if (dataTersaring.length === 0) {
        tbodyMahasiswa.innerHTML = '<tr><td colspan="10" class="kosong">Tidak ada data mahasiswa yang cocok.</td></tr>';
    } else {
        tbodyMahasiswa.innerHTML = dataTersaring
            .map((mhs, indeks) => {
                const akhir = hitungAkhir(mhs.tugas, mhs.uts, mhs.uas);
                const { huruf, status } = tentukanHuruf(akhir);
                const kelasBadge = status === "Lulus" ? "badge-lulus" : "badge-gagal";

                return `
                    <tr data-id="${mhs.id}">
                        <td>${indeks + 1}</td>
                        <td>${mhs.nim}</td>
                        <td>${mhs.nama}</td>
                        <td>${mhs.tugas}</td>
                        <td>${mhs.uts}</td>
                        <td>${mhs.uas}</td>
                        <td><strong>${akhir.toFixed(2)}</strong></td>
                        <td>${huruf}</td>
                        <td><span class="badge ${kelasBadge}">${status}</span></td>
                        <td><button type="button" class="btn-hapus" data-aksi="hapus">Hapus</button></td>
                    </tr>
                `;
            })
            .join("");
    }

    const stat = hitungStatistik(daftarMahasiswa);
    statJumlah.textContent = stat.jumlah;
    statRata.textContent = stat.rata.toFixed(2);
    statMax.textContent = stat.tertinggi.toFixed(2);
    statMin.textContent = stat.terendah.toFixed(2);
    statLulus.textContent = stat.lulus;
}

// Event 1: Submit formulir tambah data
formMahasiswa.addEventListener("submit", (event) => {
    event.preventDefault();

    const nama = inputNama.value.trim();
    const nim = inputNim.value.trim();
    const tugas = Number(inputTugas.value);
    const uts = Number(inputUts.value);
    const uas = Number(inputUas.value);

    const pesan = validasiInput(nama, nim, tugas, uts, uas);
    if (pesan) {
        tampilkanError(pesan);
        return;
    }

    tampilkanError("");
    daftarMahasiswa.push({
        id: urutanId,
        nim,
        nama,
        tugas,
        uts,
        uas,
    })
    urutanId += 1;

    formMahasiswa.reset();
    inputNama.focus();
    tampilkan();
});

// Event 2: Tombol bersihkan formulir
btnResetForm.addEventListener("click", () => {
    formMahasiswa.reset();
    tampilkanError("");
    inputNama.focus();
});

// Event 3: Pencarian nama langsung (input)
inputCari.addEventListener("input", () => {
    kataKunciCari = inputCari.value;
    tampilkan();
});

// Event 4: Filter nilai huruf (event delegation)
wadahFilterHuruf.addEventListener("click", (event) => {
    const tombol = event.target.closest("button[data-huruf]");
    if (!tombol) return;

    filterHurufAktif = tombol.dataset.huruf;
    wadahFilterHuruf.querySelectorAll("button").forEach((btn) => {
        btn.classList.toggle("aktif", btn === tombol);
    });
    tampilkan();
});

// Event 5: Hapus baris data (event delegation)
tbodyMahasiswa.addEventListener("click", (event) => {
    const tombolHapus = event.target.closest('button[data-aksi="hapus"]');
    if (!tombolHapus) return;

    const baris = tombolHapus.closest("tr");
    if (!baris) return;

    const idTarget = Number(baris.dataset.id);
    daftarMahasiswa = daftarMahasiswa.filter((mhs) => mhs.id !== idTarget);
    tampilkan();
});

// Render awal
tampilkan();