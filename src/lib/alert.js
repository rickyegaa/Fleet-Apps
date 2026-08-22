import Swal from 'sweetalert2'

const baseSwal = Swal.mixin({
  customClass: {
    popup: 'fm-swal',
    confirmButton: 'fm-swal-confirm',
    cancelButton: 'fm-swal-cancel',
  },
  buttonsStyling: false,
})

const toastMixin = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2600,
  timerProgressBar: true,
  customClass: { popup: 'fm-swal fm-swal-toast' },
})

export function successToast(title) {
  return toastMixin.fire({ icon: 'success', title })
}

export function errorToast(title) {
  return toastMixin.fire({ icon: 'error', title })
}

export function alertSuccess(title, text) {
  return baseSwal.fire({ icon: 'success', title, text, confirmButtonText: 'Oke' })
}

export function alertError(title, text) {
  return baseSwal.fire({ icon: 'error', title, text, confirmButtonText: 'Mengerti' })
}

export async function confirmDialog({ title, text, confirmText = 'Ya, Lanjutkan', danger = false }) {
  const res = await baseSwal.fire({
    icon: danger ? 'warning' : 'question',
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: 'Batal',
    customClass: {
      popup: 'fm-swal',
      confirmButton: danger ? 'fm-swal-confirm fm-swal-danger' : 'fm-swal-confirm',
      cancelButton: 'fm-swal-cancel',
    },
    buttonsStyling: false,
    reverseButtons: true,
  })
  return res.isConfirmed
}

export async function confirmDelete(itemLabel) {
  return confirmDialog({
    title: 'Hapus data?',
    text: `${itemLabel} akan dihapus permanen dan tidak bisa dikembalikan.`,
    confirmText: 'Ya, Hapus',
    danger: true,
  })
}
