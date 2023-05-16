import fs from 'fs';
import profiler from 'v8-profiler-next';

export default function profile(name: string) {
  profiler.setGenerateType(1);
  profiler.startProfiling(name, true);
  afterAll(() => {
    const recordedProfile = profiler.stopProfiling(name);
    recordedProfile.export((err, res) => {
      if (res) {
        fs.writeFileSync(`${name}.cpuprofile`, res);
        recordedProfile.delete();
      }
    });
  });
}
