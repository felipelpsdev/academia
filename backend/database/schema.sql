DROP TABLE IF EXISTS treino_exercicios, treinos, exercicios, alunos, planos, usuarios;
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(100) NOT NULL,
  perfil ENUM('admin','aluno') NOT NULL DEFAULT 'aluno'
);
CREATE TABLE planos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  preco DECIMAL(8,2) NOT NULL,
  duracao_meses INT NOT NULL
);
CREATE TABLE alunos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL UNIQUE,
  plano_id INT NULL,
  telefone VARCHAR(20),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (plano_id) REFERENCES planos(id)
);
CREATE TABLE exercicios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  grupo_muscular VARCHAR(50) NOT NULL
);
CREATE TABLE treinos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  aluno_id INT NOT NULL,
  nome VARCHAR(100) NOT NULL,
  objetivo VARCHAR(150) NOT NULL,
  FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE
);
CREATE TABLE treino_exercicios (
  treino_id INT NOT NULL,
  exercicio_id INT NOT NULL,
  series INT NOT NULL,
  repeticoes INT NOT NULL,
  PRIMARY KEY (treino_id, exercicio_id),
  FOREIGN KEY (treino_id) REFERENCES treinos(id) ON DELETE CASCADE,
  FOREIGN KEY (exercicio_id) REFERENCES exercicios(id)
);
