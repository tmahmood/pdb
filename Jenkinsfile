pipeline {
  agent any
  stages {
    stage('build') {
      steps {
        sh './gradlew clean; npm update; webpack;  ./gradlew build; '
      }
    }
    stage('deploy') {
      steps {
        sh 'rsync build/libs/*jar mahmood@106.187.49.19:bin'
      }
    }
  }
}