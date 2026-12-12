import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../config';

// A plain-text map of the site for AI assistants and answer engines (llmstxt.org format).
export const GET: APIRoute = async ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const a = (p: string) => new URL(`${base}${p}`, site).toString();
  const docs = (await getCollection('docs')).sort((x, y) => x.data.order - y.data.order);
  const news = (await getCollection('news')).sort((x, y) => y.data.order - x.data.order);
  const body = `# NetSilcon

> ${SITE.description}

NetSilcon is an open-source project by ${SITE.author}: neural network engines on FPGA with a fixed shape and loadable numbers. Code, models and logs: ${SITE.githubUrl}.

NetSilcon-6x4 is a neural network on FPGA: a fixed 4 -> 6 -> 6 -> 6 -> 6 -> 2 int8 network in Verilog with loadable weights, biases and shifts (a 201-byte model with CRC-16). Measured on a Sipeed Tang Nano 20K (Gowin GW2AR-18) at 27 MHz: 15 clock cycles (0.556 us) per inference, 576/576 bit-exact results on each of three jobs, 9,600 hardware-in-the-loop decisions with 0 mismatches. Production silicon (QFN-24, SPI, on-chip flash) is a design target, not built yet.

NetSilcon-64x6 is the larger engine on the same board: a 16 -> 64 x 6 -> 16 int8 network, 22,528 weights in 32 block RAMs, 64 multiply-accumulate lanes, a 23,335-byte model with CRC-32. Measured: 448 clock cycles (16.6 us at 27 MHz) per inference, 3,200 vectors bit-exact on the FPGA, 31x fewer clock cycles than a laptop CPU (best C code). Its trained rover controller (16 LiDAR sectors -> speed, steering) made 19,200 hardware-in-the-loop decisions with 0 mismatches. A second NetSilcon-64x6 model, trained on the right-hand rule, reached the exit in 72 of 80 unseen simulated mazes with 0 crashes (the rover model: 38 of 80); on 30 Nov 2026 the real FPGA drove 30 unseen mazes in a hardware-in-the-loop test (27 solved, 0 crashes, 80,539 decisions, 0 mismatches, every run identical to Python); a live maze simulator runs in the browser at ${a('/sim/maze_simulator.html')}. Anyone can train a NetSilcon-64x6 model from a CSV table (up to 16 inputs, up to 16 classes or values) with python/model/train_csv.py; GUIDE.md in the repository covers clone to application.

New engines (Lab page, branches of the repository), measured on the Tang Nano 20K on 30 Nov 2026: NetSilcon-6x4-8IO (8 -> 6 x 4 -> 8, 236 parameters, 273-byte model with CRC-16, 26 clocks = 0.96 us, two models 576/576 bit-exact on the board); NetSilcon-LM-0 (a 27,834-parameter character-level language model for a pump controller on the 64x6 datapath, 14/14 board answers identical to the Python int8 model); NetSilcon-NF4x4 (a rewirable neuron fabric, 16 blocks x 4 neurons, wiring and weights uploaded in a 2,308-byte image, 8 networks bit-exact on one bitstream). NetSilcon-6x4-LGNs (logic gate networks, no weights): all four circuits on one bitstream, 16,384/16,384 golden vectors bit-exact on the board, 0 BSRAM, 0 DSP.

## Main pages

- [AI on FPGA: train and run your own model](${a('/ai-on-fpga/')}): what fits on a small FPGA, why, and the four steps from a CSV table to a model on the board
- [Neural network on FPGA: how it works, step by step](${a('/neural-network-on-fpga/')}): guide with a measured example
- [Technology](${a('/technology/')}): the neuron maths, the 15-clock pipeline, safe model loading
- [NetSilcon-6x4](${a('/netsilcon-6x4/')}): specifications with measured / estimated / target labels, pinout, datasheet
- [NetSilcon-64x6](${a('/netsilcon-64x6/')}): 22,528-weight engine, clock-cycle comparison, trained rover controller
- [FPGA AI accelerator](${a('/fpga-ai-accelerator/')}): architectures, measured numbers, when an FPGA wins
- [Neural network in Verilog](${a('/verilog-neural-network/')}): int8 MAC, ReLU, requantization, bit-exact testing
- [Tang Nano 20K neural network](${a('/tang-nano-20k-neural-network/')}): what fits, build steps, results
- [TinyML on FPGA](${a('/tinyml-fpga/')}): FPGA vs microcontroller, workflow
- [Benchmarks](${a('/benchmarks/')}): same int8 network on FPGA, Cortex-M4, laptop CPU, edge GPU and NPU
- [NetSilcon-Studio](${a('/studio/')}): training, quantization and upload tools
- [Playground](${a('/playground/')}): bit-exact networks in the browser (4- and 8-input engines), rover and maze simulators, the learned-equation driver and the LM-0 chat
- [Lab](${a('/lab/')}): new engines with measured board results and honest limits
- [NetSilcon-6x4-8IO](${a('/netsilcon-6x4-8io/')}): 8 inputs, 8 outputs, 26 clocks, two models bit-exact on the board, timing and constant-folding lessons
- [NetSilcon-LM-0](${a('/netsilcon-lm-0/')}): a 27,834-parameter character-level language model on the FPGA, 510 clocks per character
- [NetSilcon-NF4x4](${a('/netsilcon-nf4x4/')}): rewirable neuron fabric, network shape and weights uploaded at run time, 8 networks on one bitstream
- [NetSilcon-OpNet](${a('/netsilcon-opnet/')}): operator networks that learn an equation instead of weights (each node learns add, multiply, min or max); a 22-node equation drives a simulated rover through waypoints about as well as a 22,928-parameter network (both equations on one Tang Nano 20K with constants of at most 2 powers of two: 37 % logic, 6,000 vectors and 9,082 hardware-in-the-loop driving decisions, 0 mismatches; a loadable engine runs either equation as a program uploaded over USB: one bitstream, 13 % logic, 44 MHz, 0 mismatches); live simulator at ${a('/sim/opnet_drive.html')}
- [NetSilcon-RV96](${a('/netsilcon-rv96/')}): a PicoRV32 RISC-V core controls a 96-lane int8 neural array; the firmware runs any int8 MLP as a list of 96-output tiles, so one bitstream runs the 64x6 rover model, the LM-0 language model and wider tiled networks (on the Tang Nano 20K, 10 Dec 2026: five 64x6 models 4,200/4,200 golden vectors, maze driving 6/6 unseen mazes with 7,199 decisions, LM-0 14/14 answers, all identical to Python; Gowin EDA 52 % logic, all 96 int8 multipliers, Fmax 69.9 MHz; simulation 729/729, mutation tests 14/14; SDRAM step 1: own controller for the built-in 8 MB SDRAM, 0 wrong words over 5 x 8 MB on the board, 53.6 MB/s write, 57.2 MB/s read; step 2: weights streamed from the SDRAM, a 2,361,600-parameter 1024-1024-1024-256 network gives 100/100 random inputs identical to Python on the board, 41.7 ms per inference; NetSilcon-LM-1, a 1.6 M parameter character language model running from the SDRAM, 118/118 answers identical to Python, 30.2 ms per character; a pretrained open-source transformer, stories260K from Karpathy's llama2.c, runs on it with 4/4 stories of 120 tokens identical to Python; with attention, RoPE and the SiLU gate on the lanes (firmware v3) at 18.7 tokens/s, up from 1.2)
- [NetSilcon-6x4-LGNs](${a('/netsilcon-lgn/')}): logic gate networks frozen into combinational Verilog, 0 registers in the core, 16,384 vectors bit-exact on the board
- [Language model on FPGA](${a('/language-model-on-fpga/')}): guide: what fits on a small FPGA, generation in hardware, int8 training, measured numbers
- [Applications](${a('/applications/')}): including how to suggest a use case
- [About and contact](${a('/about/')}): ${SITE.contact.linkedin}
- [Roadmap](${a('/roadmap/')})

## Docs

${docs.map((d) => `- [${d.data.title}](${a(`/docs/${d.id}/`)}): ${d.data.description}`).join('\n')}

## News

${news.map((n) => `- [${n.data.title}](${a(`/news/${n.id}/`)}): ${n.data.description}`).join('\n')}

## Optional

- [NetSilcon-6x4 datasheet (PDF)](${a('/files/NetSilcon-6x4_Datasheet.pdf')})
- [NetSilcon-64x6 datasheet (PDF)](${a('/files/NetSilcon-64x6_Datasheet.pdf')})
- [Source code](${SITE.githubUrl}): Apache-2.0
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
