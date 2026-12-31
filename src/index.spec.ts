import { gitDescribeSync } from 'git-describe';
import { gitBranch } from './gitBranch';
import { hostname } from 'os';
import { valid } from 'semver';

import { versionFromGitTag } from '.';

jest.mock('git-describe');
jest.mock('os');
jest.mock('./gitBranch');

describe('version-from-git-tag', () => {
  it.each([
    ['___', 'branch'],
    ['修复', 'branch'],
    ['01/23', 'branch-0123'],
    ['0', '0'],
    ['123', '123'],
    ['01-fix', '01-fix'],
  ])('produces a valid prerelease identifier for %s', (name, expected) => {
    for (const version of ['1.2.3', '2.0.0-rc.1']) {
      (gitBranch as jest.Mock).mockReturnValueOnce(name);
      (gitDescribeSync as jest.Mock).mockReturnValueOnce({
        hash: 'g9234bfb',
        distance: 1,
        semver: { version },
      });

      const result = versionFromGitTag();
      const separator = version.includes('-') ? '.' : '-';
      expect(result).toEqual(`${version}${separator}${expected}+1.9234bfb`);
      expect(valid(result)).not.toBeNull();
    }
  });

  describe('with no tag', () => {
    const hash = '9234bfb';
    const gitDescribe = {
      hash,
    };
    describe('when the repo is dirty', () => {
      const dirty = true;
      beforeEach(() => {
        (gitDescribeSync as jest.Mock).mockReturnValue({
          ...gitDescribe,
          dirty,
        });
      });
      describe('with a hostname with no dots', () => {
        beforeEach(() => {
          (hostname as jest.Mock).mockReturnValue('HOSTNAME');
        });
        it('displays the version number correctly', () => {
          expect(versionFromGitTag()).toEqual(
            '9234bfb-featwhatever+9234bfb.SNAPSHOT.HOSTNAME'
          );
        });
      });
      it('displays the version number correctly', () => {
        expect(versionFromGitTag()).toEqual(
          '9234bfb-featwhatever+9234bfb.SNAPSHOT.HOSTNAME'
        );
      });
    });
    describe('when the repo is not dirty', () => {
      const dirty = false;
      beforeEach(() => {
        (gitDescribeSync as jest.Mock).mockReturnValue({
          ...gitDescribe,
          dirty,
        });
      });
      it('displays the version number correctly', () => {
        expect(versionFromGitTag()).toEqual('9234bfb-featwhatever+9234bfb');
      });
    });
  });

  describe('with a tag', () => {
    const hash = 'g9234bfb';

    describe('with no semver', () => {
      const tag = 'sometag';
      const gitDescribe = {
        tag,
        hash,
      };
      describe('when the repo is not on an exact tag', () => {
        const distance = 1;
        describe('when the repo is dirty', () => {
          const dirty = true;
          beforeEach(() => {
            (gitDescribeSync as jest.Mock).mockReturnValue({
              ...gitDescribe,
              dirty,
              distance,
            });
          });
          it('displays the version number correctly', () => {
            expect(versionFromGitTag()).toEqual(
              'sometag-featwhatever+1.9234bfb.SNAPSHOT.HOSTNAME'
            );
          });
        });
        describe('when the repo is not dirty', () => {
          const dirty = false;
          beforeEach(() => {
            (gitDescribeSync as jest.Mock).mockReturnValue({
              ...gitDescribe,
              dirty,
              distance,
            });
          });
          it('displays the version number correctly', () => {
            expect(versionFromGitTag()).toEqual(
              'sometag-featwhatever+1.9234bfb'
            );
          });
        });
      });
      describe('when the repo is on an exact tag', () => {
        const distance = 0;
        describe('when the repo is dirty', () => {
          const dirty = true;
          beforeEach(() => {
            (gitDescribeSync as jest.Mock).mockReturnValue({
              ...gitDescribe,
              dirty,
              distance,
            });
          });
          it('displays the version number correctly', () => {
            expect(versionFromGitTag()).toEqual(
              'sometag-featwhatever+0.9234bfb.SNAPSHOT.HOSTNAME'
            );
          });
        });
        describe('when the repo is not dirty', () => {
          const dirty = false;
          beforeEach(() => {
            (gitDescribeSync as jest.Mock).mockReturnValue({
              ...gitDescribe,
              dirty,
              distance,
            });
          });
          it('displays the version number correctly', () => {
            expect(versionFromGitTag()).toEqual('sometag');
          });
        });
      });
    });

    describe('with a release version', () => {
      const version = '1.2.3';
      const tag = `v${version}`;
      const gitDescribe = {
        hash,
        tag,
        semver: {
          version,
        },
      };

      describe('when on a branch named feat/whatever', () => {
        (gitBranch as jest.Mock).mockReturnValue('feat/whatever');

        describe('when the repo is not on an exact tag', () => {
          const distance = 1;
          describe('when the repo is dirty', () => {
            const dirty = true;

            beforeEach(() => {
              (gitDescribeSync as jest.Mock).mockReturnValue({
                ...gitDescribe,
                dirty,
                distance,
              });
            });
            it('displays the version number correctly', () => {
              expect(versionFromGitTag()).toEqual(
                '1.2.3-featwhatever+1.9234bfb.SNAPSHOT.HOSTNAME'
              );
            });
          });
          describe('when the repo is not dirty', () => {
            const dirty = false;
            beforeEach(() => {
              (gitDescribeSync as jest.Mock).mockReturnValue({
                ...gitDescribe,
                dirty,
                distance,
              });
            });
            it('displays the version number correctly', () => {
              expect(versionFromGitTag()).toEqual(
                '1.2.3-featwhatever+1.9234bfb'
              );
            });
          });
        });
        describe('when the repo is on an exact tag', () => {
          const distance = 0;
          describe('when the repo is dirty', () => {
            const dirty = true;
            beforeEach(() => {
              (gitDescribeSync as jest.Mock).mockReturnValue({
                ...gitDescribe,
                dirty,
                distance,
              });
            });
            it('displays the version number correctly', () => {
              expect(versionFromGitTag()).toEqual(
                '1.2.3-featwhatever+0.9234bfb.SNAPSHOT.HOSTNAME'
              );
            });
          });
          describe('when the repo is not dirty', () => {
            const dirty = false;
            beforeEach(() => {
              (gitDescribeSync as jest.Mock).mockReturnValue({
                ...gitDescribe,
                dirty,
                distance,
              });
            });
            it('displays the version number correctly', () => {
              expect(versionFromGitTag()).toEqual('1.2.3');
            });
          });
        });
      });
    });
    describe('with a prerelease version', () => {
      const version = '1.2.3-beta';
      const tag = `v${version}`;
      const gitDescribe = {
        hash,
        tag,
        semver: {
          version,
        },
      };
      describe('when the repo is not on an exact tag', () => {
        const distance = 1;
        describe('when the repo is dirty', () => {
          const dirty = true;

          beforeEach(() => {
            (gitDescribeSync as jest.Mock).mockReturnValue({
              ...gitDescribe,
              dirty,
              distance,
            });
          });
          it('displays the version number correctly', () => {
            expect(versionFromGitTag()).toEqual(
              '1.2.3-beta.featwhatever+1.9234bfb.SNAPSHOT.HOSTNAME'
            );
          });
        });
        describe('when the repo is not dirty', () => {
          const dirty = false;
          beforeEach(() => {
            (gitDescribeSync as jest.Mock).mockReturnValue({
              ...gitDescribe,
              dirty,
              distance,
            });
          });
          it('displays the version number correctly', () => {
            expect(versionFromGitTag()).toEqual(
              '1.2.3-beta.featwhatever+1.9234bfb'
            );
          });
        });
      });
      describe('when the repo is on an exact tag', () => {
        const distance = 0;
        describe('when the repo is dirty', () => {
          const dirty = true;
          beforeEach(() => {
            (gitDescribeSync as jest.Mock).mockReturnValue({
              ...gitDescribe,
              dirty,
              distance,
            });
          });
          it('displays the version number correctly', () => {
            expect(versionFromGitTag()).toEqual(
              '1.2.3-beta.featwhatever+0.9234bfb.SNAPSHOT.HOSTNAME'
            );
          });
        });
        describe('when the repo is not dirty', () => {
          const dirty = false;
          beforeEach(() => {
            (gitDescribeSync as jest.Mock).mockReturnValue({
              ...gitDescribe,
              dirty,
              distance,
            });
          });
          it('displays the version number correctly', () => {
            expect(versionFromGitTag()).toEqual('1.2.3-beta');
          });
        });
      });
    });
  });
});
