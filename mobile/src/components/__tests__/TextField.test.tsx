import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { TextField } from '../TextField';

describe('TextField', () => {
  it('etiketi gösterir ve girişe erişilebilir ad olarak verir', async () => {
    await render(<TextField label="E-posta" value="" onChangeText={jest.fn()} />);

    expect(screen.getByText('E-posta')).toBeTruthy();
    expect(screen.getByLabelText('E-posta')).toBeTruthy();
  });

  it('yazılan metni onChangeText ile iletir', async () => {
    const onChangeText = jest.fn();
    await render(<TextField label="E-posta" value="" onChangeText={onChangeText} />);

    await fireEvent.changeText(screen.getByLabelText('E-posta'), 'ayse@example.com');

    expect(onChangeText).toHaveBeenCalledWith('ayse@example.com');
  });

  it('hata varken yardımcı metin yerine hata mesajını gösterir', async () => {
    await render(
      <TextField
        label="Şifre"
        value=""
        onChangeText={jest.fn()}
        helper="En az 8 karakter"
        error="Şifre en az 8 karakter olmalıdır."
      />,
    );

    expect(screen.getByText('Şifre en az 8 karakter olmalıdır.')).toBeTruthy();
    expect(screen.queryByText('En az 8 karakter')).toBeNull();
  });

  it('hata yokken yardımcı metni gösterir', async () => {
    await render(
      <TextField label="Şifre" value="" onChangeText={jest.fn()} helper="En az 8 karakter" error={null} />,
    );

    expect(screen.getByText('En az 8 karakter')).toBeTruthy();
  });

  it('editable=false girişi düzenlenemez yapar', async () => {
    await render(<TextField label="E-posta" value="a@b.co" onChangeText={jest.fn()} editable={false} />);

    expect(screen.getByLabelText('E-posta').props.editable).toBe(false);
  });

  it('sağdaki öğeyi (ör. TRY etiketi) çizer', async () => {
    await render(<TextField label="Tutar (₺)" value="" onChangeText={jest.fn()} right={<Text>TRY</Text>} />);

    expect(screen.getByText('TRY')).toBeTruthy();
  });
});
