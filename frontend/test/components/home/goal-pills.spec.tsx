import { screen } from '@testing-library/react-native';
import { GoalPills } from '@/features/home/components/goal-pills';
import { renderWithProviders } from '../../helpers/render-with-providers';

describe('GoalPills', () => {
  it('shows star and limit progress', async () => {
    await renderWithProviders(
      <GoalPills stars={{ done: 1, total: 3 }} safeLimits={2} totalLimits={3} limitsKnown />,
    );
    expect(screen.getByText('Bintang 1/3')).toBeTruthy();
    expect(screen.getByText('Batas aman 2/3')).toBeTruthy();
    expect(screen.getByTestId('icon-ProhibitIcon')).toBeTruthy();
  });

  it('marks both conditions as met', async () => {
    await renderWithProviders(
      <GoalPills stars={{ done: 2, total: 2 }} safeLimits={3} totalLimits={3} limitsKnown />,
    );
    expect(screen.getAllByTestId('icon-CheckCircleIcon')).toHaveLength(2);
  });

  it('does not claim limits are safe when usage is unknown or there are no limits', async () => {
    await renderWithProviders(
      <GoalPills stars={{ done: 0, total: 0 }} safeLimits={0} totalLimits={2} limitsKnown={false} />,
    );
    expect(screen.getByText('Batas aman –/2')).toBeTruthy();
    expect(screen.queryByTestId('icon-CheckCircleIcon')).toBeNull();
  });
});
