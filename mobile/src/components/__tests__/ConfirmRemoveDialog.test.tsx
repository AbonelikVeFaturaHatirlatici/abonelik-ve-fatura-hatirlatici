import { fireEvent, render, screen } from '@testing-library/react-native';

import { ConfirmRemoveDialog } from '../ConfirmRemoveDialog';

// UIR-03: başlık ve uyarı şartnamedeki metinle birebir aynı olmalı.
const TITLE = 'Takipten çıkarılsın mı?';
const WARNING = 'Servisteki gerçek aboneliğiniz iptal edilmez.';

async function renderDialog(props: { visible?: boolean; loading?: boolean } = {}) {
  const onCancel = jest.fn();
  const onConfirm = jest.fn();
  await render(
    <ConfirmRemoveDialog
      visible={props.visible ?? true}
      loading={props.loading}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />,
  );
  return { onCancel, onConfirm };
}

describe('ConfirmRemoveDialog', () => {
  it('görünmezken hiçbir şey çizmez', async () => {
    await renderDialog({ visible: false });

    expect(screen.queryByText(TITLE)).toBeNull();
  });

  it('başlığı, uyarıyı ve erişilebilir adlı iki butonu gösterir', async () => {
    await renderDialog();

    expect(screen.getByText(TITLE)).toBeTruthy();
    expect(screen.getByText(WARNING)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Vazgeç' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Takipten Çıkar' })).toBeTruthy();
  });

  it('"Vazgeç" yalnızca onCancel’ı çağırır', async () => {
    const { onCancel, onConfirm } = await renderDialog();

    await fireEvent.press(screen.getByRole('button', { name: 'Vazgeç' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('"Takipten Çıkar" onConfirm’u çağırır', async () => {
    const { onCancel, onConfirm } = await renderDialog();

    await fireEvent.press(screen.getByRole('button', { name: 'Takipten Çıkar' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('istek sürerken butonlar basılamaz ve onay etiketi yerine gösterge çıkar', async () => {
    const { onCancel, onConfirm } = await renderDialog({ loading: true });

    const [cancel, confirm] = screen.getAllByRole('button');
    await fireEvent.press(cancel);
    await fireEvent.press(confirm);

    expect(screen.queryByText('Takipten Çıkar')).toBeNull();
    expect(cancel).toBeDisabled();
    expect(confirm).toBeDisabled();
    expect(onCancel).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
