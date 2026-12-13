const React = require('react');
const { View } = require('react-native');

module.exports = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === '__esModule') {
        return true;
      }
      if (typeof prop !== 'string') {
        return undefined;
      }
      const MockIcon = (props) =>
        React.createElement(View, {
          testID: props.testID ?? `icon-${prop}`,
          accessibilityLabel: props.title,
        });
      MockIcon.displayName = prop;
      return MockIcon;
    },
  },
);
