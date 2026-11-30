import { fireEvent, render, screen } from '@testing-library/react-native';

import { AppButton } from '../AppButton';

describe('AppButton', () => {
  it('etiketi buton rolüyle ve erişilebilir adıyla gösterir', async () => {
    await render(<AppButton label="Kaydet" onPress={jest.fn()} />);

    const button = screen.getByRole('button', { name: 'Kaydet' });
    expect(button).toBeEnabled();
    expect(screen.getByText('Kaydet')).toBeTruthy();
  });

  it('basıldığında onPress çağrılır', async () => {
    const onPress = jest.fn();
    await render(<AppButton label="Kaydet" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('danger varyantı da basılabilir', async () => {
    const onPress = jest.fn();
    await render(<AppButton label="Takipten Çıkar" variant="danger" block={false} onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Takipten Çıkar' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('disabled iken basılamaz ve erişilebilirlik durumunda pasif görünür', async () => {
    const onPress = jest.fn();
    await render(<AppButton label="Kaydet" onPress={onPress} disabled />);

    const button = screen.getByRole('button', { name: 'Kaydet' });
    await fireEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
    expect(button).not.toBeBusy();
  });

  it('loading iken etiket yerine ilerleme göstergesi çıkar ve basılamaz', async () => {
    const onPress = jest.fn();
    await render(<AppButton label="Kaydet" onPress={onPress} loading />);

    // Erişilebilir ad korunur; ekran okuyucu hâlâ "Kaydet, meşgul" der.
    const button = screen.getByRole('button', { name: 'Kaydet' });
    await fireEvent.press(button);

    expect(screen.queryByText('Kaydet')).toBeNull();
    expect(onPress).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
    expect(button).toBeBusy();
  });
});
