pipeline {
  agent any
  stages {
    stage('build') {
      steps {
        sh './gradlew clean'
        sh './gradlew build'
        sh './gradlew jar'
      }
    }
    stage('deploy') {
      steps {
        sh 'rsync build/libs/*jar mahmood@106.187.49.19:bin'
      }
    }
  }
}
