import '../id-share.css';

export function setupIdShare() {
  const download = document.querySelector('.id-actions a');
  const dialog = document.querySelector('.id-dialog');
  const site = dialog.querySelector('a').href;
  const url = new URL(download.getAttribute('href'), site).href;
  const title = dialog.querySelector('h2').textContent + ' • Developer ID';
  const output = dialog.querySelector('output');
  const input = dialog.querySelector('input');
  let files;

  // Prepare the file before the tap so the native sheet retains user activation.
  if (navigator.share && navigator.canShare) {
    fetch(download.href).then(async response => {
      if (!response.ok || !response.headers.get('content-type')?.startsWith('image/png')) return;
      const file = new File([await response.blob()], download.download, {type:'image/png'});
      if (navigator.canShare({files:[file]})) files = [file];
    }).catch(() => { /* Link sharing remains available offline. */ });
  }

  function showLinks() {
    input.hidden = true;
    output.textContent = '';
    dialog.showModal();
  }
  document.querySelector('#show-qr').onclick = showLinks;
  document.querySelector('#share-id').onclick = async () => {
    if (!navigator.share) return showLinks();
    try {
      await navigator.share(files ? {title, files} : {title, url});
    } catch (error) {
      if (error.name !== 'AbortError') showLinks();
    }
  };

  async function copy(link, label) {
    input.hidden = true;
    try {
      await navigator.clipboard.writeText(link);
      output.textContent = label + ' link copied';
    } catch {
      output.textContent = 'Select and copy this link';
      input.value = link;
      input.hidden = false;
      input.focus();
      input.select();
    }
  }
  dialog.querySelector('#copy-card').onclick = () => copy(url, 'ID');
  dialog.querySelector('#copy-site').onclick = () => copy(site, 'Portfolio');
}
