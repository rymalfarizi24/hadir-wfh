export default {
    extends: ['@commitlint/config-conventional'],
    rules: {
        'type-enum': [2, 'always', ['feat', 'change', 'fix', 'refactor', 'test', 'docs', 'chore']],
        'scope-empty': [2, 'never'],
    },
};