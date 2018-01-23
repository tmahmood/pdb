pipeline {
  agent any
  stages {
    stage('build') {
      steps {
        sh './gradlew build'
        sh '''
./gradlew jar'''
      }
    }
    stage('deploy') {
      steps {
        sh 'rsync build/libs/pdb-0.1.0.jar mahmood@106.187.49.19:bin'
      }
    }
  }
}