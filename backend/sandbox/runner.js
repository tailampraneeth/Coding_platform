import { spawn, execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMP_DIR = path.join(__dirname, 'temp');

// Ensure temp directory exists
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

// Check command availability
const isCommandAvailable = (cmd) => {
  try {
    execSync(`where ${cmd}`, { stdio: 'ignore' });
    return true;
  } catch (e) {
    return false;
  }
};

const pythonCmd = isCommandAvailable('python') ? 'python' : (isCommandAvailable('python3') ? 'python3' : (isCommandAvailable('py') ? 'py' : null));
const cppCmd = isCommandAvailable('g++') ? 'g++' : null;
const cCmd = isCommandAvailable('gcc') ? 'gcc' : null;
const javacCmd = isCommandAvailable('javac') ? 'javac' : null;
const javaCmd = isCommandAvailable('java') ? 'java' : null;

const getCommandVersion = (cmd) => {
  if (!cmd) return 'Missing';
  try {
    let output = '';
    if (cmd === 'gcc' || cmd === 'g++') {
      output = execSync(`"${cmd}" --version`, { encoding: 'utf-8', stdio: 'pipe' });
      const match = output.match(/(\d+\.\d+\.\d+)/);
      return match ? match[1] : 'Unknown';
    } else if (cmd === 'java' || cmd === 'javac') {
      output = execSync(`"${cmd}" -version`, { encoding: 'utf-8', stdio: 'pipe' });
      const match = output.match(/(\d+(\.\d+)*)/);
      return match ? match[1] : 'Unknown';
    } else { // Python
      try {
        output = execSync(`"${cmd}" --version`, { encoding: 'utf-8', stdio: 'pipe' });
      } catch (err) {
        output = (err.stdout ? err.stdout.toString() : '') + (err.stderr ? err.stderr.toString() : '');
      }
      const match = output.match(/(\d+\.\d+\.\d+)/);
      return match ? match[1] : 'Unknown';
    }
  } catch (e) {
    const errOutput = (e.stdout ? e.stdout.toString() : '') + (e.stderr ? e.stderr.toString() : '');
    const match = errOutput.match(/(\d+(\.\d+)*)/);
    if (match) return match[1];
    return 'Available';
  }
};

const gccVer = cCmd ? getCommandVersion(cCmd) : 'Missing';
const gppVer = cppCmd ? getCommandVersion(cppCmd) : 'Missing';
const javaVer = javacCmd ? getCommandVersion(javacCmd) : 'Missing';
const pythonVer = pythonCmd ? getCommandVersion(pythonCmd) : 'Missing';

console.log(`🔨 Sandbox Compilers:
GCC: ${gccVer !== 'Missing' ? `Available (${gccVer})` : 'Missing'}
G++: ${gppVer !== 'Missing' ? `Available (${gppVer})` : 'Missing'}
Java: ${javaVer !== 'Missing' ? `Available (${javaVer})` : 'Missing'}
Python: ${pythonVer !== 'Missing' ? `Available (${pythonVer})` : 'Missing'}`);

export const getCompilerStatus = () => {
  return {
    c: cCmd ? 'Available' : 'Unavailable',
    cpp: cppCmd ? 'Available' : 'Unavailable',
    java: (javacCmd && javaCmd) ? 'Available' : 'Unavailable',
    python: pythonCmd ? 'Available' : 'Unavailable'
  };
};

export const getCompilerVersions = () => {
  return {
    gcc: gccVer,
    gpp: gppVer,
    java: javaVer,
    python: pythonVer
  };
};

export const runCode = async (language, code, input, timeLimit = 2000, memoryLimitMB = 256) => {
  const runId = uuidv4();
  const runDir = path.join(TEMP_DIR, `run_${runId}`);
  fs.mkdirSync(runDir, { recursive: true });

  const cleanUp = () => {
    try {
      if (fs.existsSync(runDir)) {
        fs.rmSync(runDir, { recursive: true, force: true });
      }
    } catch (err) {
      // Ignore cleanup error
    }
  };

  const cleanLang = language.toLowerCase();

  // 1. Pre-execution Compiler/Interpreter Checks
  if (cleanLang === 'c' && !cCmd) {
    cleanUp();
    return {
      verdict: 'Compilation Error',
      stdout: '',
      stderr: 'Language temporarily unavailable on this server.',
      executionTime: 0,
      memoryUsage: 0
    };
  }
  if (cleanLang === 'cpp' && !cppCmd) {
    cleanUp();
    return {
      verdict: 'Compilation Error',
      stdout: '',
      stderr: 'Language temporarily unavailable on this server.',
      executionTime: 0,
      memoryUsage: 0
    };
  }
  if (cleanLang === 'java' && (!javacCmd || !javaCmd)) {
    cleanUp();
    return {
      verdict: 'Compilation Error',
      stdout: '',
      stderr: 'Language temporarily unavailable on this server.',
      executionTime: 0,
      memoryUsage: 0
    };
  }
  if (cleanLang === 'python' && !pythonCmd) {
    cleanUp();
    return {
      verdict: 'Compilation Error',
      stdout: '',
      stderr: 'Language temporarily unavailable on this server.',
      executionTime: 0,
      memoryUsage: 0
    };
  }


  // 2. Format Source Code files
  let fileName = '';
  let compileCmd = '';
  let compileArgs = [];
  let executeCmd = '';
  let executeArgs = [];
  let finalCode = code;

  if (cleanLang === 'python') {
    fileName = 'solution.py';
    compileCmd = pythonCmd;
    compileArgs = ['-m', 'py_compile', 'solution.py']; // Syntax check
    executeCmd = pythonCmd;
    executeArgs = ['solution.py'];
  } else if (cleanLang === 'cpp') {
    fileName = 'solution.cpp';
    compileCmd = cppCmd;
    compileArgs = ['solution.cpp', '-std=c++17', '-O2', '-o', 'solution.exe'];
    executeCmd = path.join(runDir, 'solution.exe');
    executeArgs = [];
  } else if (cleanLang === 'c') {
    fileName = 'solution.c';
    compileCmd = cCmd;
    compileArgs = ['solution.c', '-o', 'solution.exe'];
    executeCmd = path.join(runDir, 'solution.exe');
    executeArgs = [];
  } else if (cleanLang === 'java') {
    fileName = 'Main.java';
    // Java requirement: Class name must always be Main
    finalCode = code
      .replace(/public\s+class\s+[a-zA-Z0-9_$]+/g, 'public class Main')
      .replace(/class\s+Solution/g, 'class Main');
    
    compileCmd = javacCmd;
    compileArgs = ['Main.java'];
    executeCmd = javaCmd;
    executeArgs = ['-cp', runDir, 'Main'];
  }

  const filePath = path.join(runDir, fileName);
  fs.writeFileSync(filePath, finalCode, 'utf-8');

  // 3. Run Compilation/Syntax Verification
  if (compileCmd) {
    try {
      execSync(`"${compileCmd}" ${compileArgs.join(' ')}`, { cwd: runDir, stdio: 'pipe', timeout: 6000 });
    } catch (err) {
      const compilationError = err.stderr ? err.stderr.toString() : (err.stdout ? err.stdout.toString() : err.message);
      cleanUp();
      return {
        verdict: 'Compilation Error',
        stdout: '',
        stderr: compilationError || 'Compilation failed with an error.',
        executionTime: 0,
        memoryUsage: 0
      };
    }
  }

  // 4. Run Process Sandbox
  return new Promise((resolve) => {
    const startTime = Date.now();
    let stdoutData = '';
    let stderrData = '';
    let maxObservedMemoryKB = 0;
    let limitExceeded = false;

    const child = spawn(executeCmd, executeArgs, { cwd: runDir });
    
    // TLE Timer
    const timeLimitTimer = setTimeout(() => {
      limitExceeded = true;
      clearInterval(memoryMonitorInterval);
      child.kill('SIGKILL');
      cleanUp();
      resolve({
        verdict: 'Time Limit Exceeded',
        stdout: '',
        stderr: `Process exceeded time limit of ${timeLimit} ms.`,
        executionTime: timeLimit,
        memoryUsage: Math.round(maxObservedMemoryKB / 1024)
      });
    }, timeLimit);

    // MLE Timer
    const memLimitKB = memoryLimitMB * 1024;
    const memoryMonitorInterval = setInterval(() => {
      if (child.pid && !limitExceeded) {
        try {
          const output = execSync(`powershell -Command "(Get-Process -Id ${child.pid} -ErrorAction SilentlyContinue).WorkingSet"`, { encoding: 'utf-8', stdio: 'pipe' });
          const bytes = parseInt(output.trim(), 10);
          if (!isNaN(bytes)) {
            const kb = Math.round(bytes / 1024);
            if (kb > maxObservedMemoryKB) {
              maxObservedMemoryKB = kb;
            }
            if (kb > memLimitKB) {
              limitExceeded = true;
              clearInterval(memoryMonitorInterval);
              clearTimeout(timeLimitTimer);
              child.kill('SIGKILL');
              cleanUp();
              resolve({
                verdict: 'Memory Limit Exceeded',
                stdout: '',
                stderr: `Process memory limit of ${memoryLimitMB} MB exceeded.`,
                executionTime: Date.now() - startTime,
                memoryUsage: Math.round(kb / 1024)
              });
            }
          }
        } catch (e) {
          // Process likely exited
        }
      }
    }, 40);

    if (child.stdin) {
      child.stdin.write(input);
      child.stdin.end();
    }

    child.stdout.on('data', (data) => {
      stdoutData += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderrData += data.toString();
    });

    child.on('close', (code) => {
      if (limitExceeded) return;
      clearInterval(memoryMonitorInterval);
      clearTimeout(timeLimitTimer);
      
      const executionTime = Date.now() - startTime;
      cleanUp();

      if (code !== 0) {
        resolve({
          verdict: 'Runtime Error',
          stdout: stdoutData,
          stderr: stderrData || `Process exited with error code ${code}.`,
          executionTime,
          memoryUsage: Math.round(maxObservedMemoryKB / 1024) || 12
        });
      } else {
        resolve({
          verdict: 'Success',
          stdout: stdoutData,
          stderr: '',
          executionTime,
          memoryUsage: Math.round(maxObservedMemoryKB / 1024) || 10
        });
      }
    });

    child.on('error', (err) => {
      if (limitExceeded) return;
      clearInterval(memoryMonitorInterval);
      clearTimeout(timeLimitTimer);
      cleanUp();
      resolve({
        verdict: 'Runtime Error',
        stdout: '',
        stderr: err.message,
        executionTime: 0,
        memoryUsage: 0
      });
    });
  });
};
